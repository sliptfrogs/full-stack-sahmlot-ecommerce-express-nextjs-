/**
 * lib/api.ts
 *
 * Axios instance configured with:
 * - Base URL from environment variable (single-line switch between dev/prod)
 * - Auth token injection on every request
 * - Automatic 401 → token refresh → retry flow
 */

import axios from 'axios';

// ✅ Change THIS one line to switch between dev mock and production
export const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/v1/api';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const matches = document.cookie.match(
    new RegExp('(?:^|; )' + name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, '\\$1') + '=([^;]*)')
  );
  return matches ? decodeURIComponent(matches[1]) : null;
}

// ---------------------------------------------------------------------------
// Request interceptor — attach user_token / admin_token cookie to outgoing requests
// ---------------------------------------------------------------------------
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const isAdminContext =
      window.location.pathname.startsWith('/admin') || (config.url && config.url.includes('/admin'));
    const adminToken = getCookie('admin_token') || localStorage.getItem('admin_token');
    const userToken = getCookie('user_token') || localStorage.getItem('user_token');
    const fallbackToken = localStorage.getItem('accessToken');

    const token = isAdminContext ? (adminToken || fallbackToken) : (userToken || fallbackToken);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---------------------------------------------------------------------------
// Response interceptor — automatic 401 token refresh & request retry flow
// ---------------------------------------------------------------------------
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    // Do not attempt refresh on auth endpoints (login/register/refresh)
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes('/auth/login') &&
      !original.url?.includes('/auth/register') &&
      !original.url?.includes('/auth/refresh')
    ) {
      original._retry = true;
      try {
        const refreshToken =
          typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

        if (!refreshToken) throw new Error('No refresh token available');

        const { data } = await axios.post(
          `${BASE_URL}/auth/refresh-token`,
          { refreshToken },
          { headers: { Authorization: `Bearer ${refreshToken}` } }
        );

        const newAccessToken =
          data.data?.tokens?.accessToken || data.data?.accessToken || data.data?.access_token;
        const newRefreshToken =
          data.data?.tokens?.refreshToken || data.data?.refreshToken || data.data?.refresh_token;

        if (!newAccessToken) throw new Error('No access token returned');

        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', newAccessToken);
          if (newRefreshToken) localStorage.setItem('refreshToken', newRefreshToken);

          const isAdminContext =
            window.location.pathname.startsWith('/admin') || (original.url && original.url.includes('/admin'));

          const cookieName = isAdminContext ? 'admin_token' : 'user_token';
          localStorage.setItem(cookieName, newAccessToken);
          document.cookie = `${cookieName}=${encodeURIComponent(newAccessToken)}; path=/; max-age=604800; SameSite=Lax`;
        }

        original.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(original);
      } catch (refreshErr) {
        if (typeof window !== 'undefined') {
          localStorage.clear();
          document.cookie = `user_token=; path=/; max-age=0; SameSite=Lax`;
          document.cookie = `admin_token=; path=/; max-age=0; SameSite=Lax`;
          const isCustomerLogin = !window.location.pathname.startsWith('/admin');
          window.location.href = isCustomerLogin ? '/login' : '/admin/login';
        }
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  },
);
