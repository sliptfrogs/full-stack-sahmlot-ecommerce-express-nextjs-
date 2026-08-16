/**
 * store/authStore.ts
 *
 * Zustand store for authentication state.
 * Persists tokens and user info to localStorage.
 * Used by lib/api.ts interceptors and auth hooks.
 */

import { create } from 'zustand';

export type AuthUser = {
  id: number;
  email: string;
  role: 'USER' | 'ADMIN';
  profile?: {
    first_name?: string;
    last_name?: string;
    phone_number?: string;
    avatar_url?: string;
  };
};

type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

type AuthStore = {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  /** Call after successful login/register to persist tokens + user */
  setAuth: (user: AuthUser, tokens: AuthTokens) => void;
  /** Call on logout to wipe all auth state */
  clearAuth: () => void;
  /** Hydrate from localStorage (call once on app mount) */
  hydrate: () => void;
};

const STORAGE_KEYS = {
  ACCESS: 'accessToken',
  REFRESH: 'refreshToken',
  USER: 'user',
} as const;

function setCookie(name: string, value: string, days = 7) {
  if (typeof document === 'undefined') return;
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function deleteCookie(name: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isAdmin: false,

  setAuth: (user, tokens) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.ACCESS, tokens.accessToken);
      localStorage.setItem(STORAGE_KEYS.REFRESH, tokens.refreshToken);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      if (user.role === 'ADMIN') {
        setCookie('admin_token', tokens.accessToken);
        localStorage.setItem('admin_token', tokens.accessToken);
        deleteCookie('user_token');
      } else {
        setCookie('user_token', tokens.accessToken);
        localStorage.setItem('user_token', tokens.accessToken);
        deleteCookie('admin_token');
      }
    }
    set({
      user,
      accessToken: tokens.accessToken,
      isAuthenticated: true,
      isAdmin: user.role === 'ADMIN',
    });
  },

  clearAuth: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEYS.ACCESS);
      localStorage.removeItem(STORAGE_KEYS.REFRESH);
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem('user_token');
      localStorage.removeItem('admin_token');
      deleteCookie('user_token');
      deleteCookie('admin_token');
    }
    set({ user: null, accessToken: null, isAuthenticated: false, isAdmin: false });
  },

  hydrate: () => {
    if (typeof window === 'undefined') return;
    try {
      const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS);
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH);
      const raw = localStorage.getItem(STORAGE_KEYS.USER);
      if ((accessToken || refreshToken) && raw) {
        const user: AuthUser = JSON.parse(raw);
        set({
          user,
          accessToken: accessToken || refreshToken,
          isAuthenticated: true,
          isAdmin: user.role === 'ADMIN',
        });
      }
    } catch {
      // Corrupted storage — clear it
      localStorage.removeItem(STORAGE_KEYS.ACCESS);
      localStorage.removeItem(STORAGE_KEYS.REFRESH);
      localStorage.removeItem(STORAGE_KEYS.USER);
      deleteCookie('user_token');
      deleteCookie('admin_token');
    }
  },
}));
