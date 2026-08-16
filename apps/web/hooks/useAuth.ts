/**
 * hooks/useAuth.ts
 *
 * TanStack Query v5 hooks for authentication.
 * useLogin, useRegister, useMe, useUpdateProfile, useChangePassword
 */

'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore, type AuthUser } from '@/store/authStore';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type LoginCredentials = {
  email: string;
  password_hash: string;
};

export type RegisterBody = {
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
};

export type LoginResponseData = {
  id: number;
  email: string;
  role: 'USER' | 'ADMIN';
  profile: { first_name: string; last_name: string };
  tokens: { accessToken: string; refreshToken: string };
};

// ---------------------------------------------------------------------------
// useLogin
// ---------------------------------------------------------------------------

export const useLogin = () => {
  const queryClient = useQueryClient();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      api.post<{ success: boolean; data: LoginResponseData }>('/auth/login', credentials)
        .then((r) => r.data.data),
    onSuccess: (data) => {
      const user: AuthUser = {
        id: data.id,
        email: data.email,
        role: data.role,
        profile: data.profile,
      };
      setAuth(user, data.tokens);
      queryClient.invalidateQueries({ queryKey: ['me'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    },
  });
};

// ---------------------------------------------------------------------------
// useAdminLogin — dedicated admin authentication hook
// ---------------------------------------------------------------------------

export const useAdminLogin = () => {
  const queryClient = useQueryClient();
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      try {
        const res = await api.post<{ success: boolean; data: LoginResponseData }>('/auth/admin/login', credentials);
        return res.data.data;
      } catch (err: unknown) {
        const errorObj = err as { response?: { status?: number } };
        // Fallback to /auth/admin-login if endpoint returns 404
        if (errorObj?.response?.status === 404) {
          const fallbackRes = await api.post<{ success: boolean; data: LoginResponseData }>('/auth/admin-login', credentials);
          return fallbackRes.data.data;
        }
        throw err;
      }
    },
    onSuccess: (data) => {
      if (data.role !== 'ADMIN') {
        throw new Error('Access denied: Account is not an administrator');
      }
      const user: AuthUser = {
        id: data.id,
        email: data.email,
        role: data.role,
        profile: data.profile,
      };
      setAuth(user, data.tokens);
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
};

// ---------------------------------------------------------------------------
// useRegister
// ---------------------------------------------------------------------------

export const useRegister = () =>
  useMutation({
    mutationFn: (body: RegisterBody) =>
      api.post<{ success: boolean; data: unknown }>('/auth/register', body).then((r) => r.data),
  });

// ---------------------------------------------------------------------------
// useMe — fetch the authenticated user profile
// ---------------------------------------------------------------------------

export const useMe = () => {
  const isAuthenticated =
    typeof window !== 'undefined'
      ? (!!localStorage.getItem('accessToken') || !!localStorage.getItem('refreshToken'))
      : false;
  const { setAuth } = useAuthStore();

  return useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await api.get<{ success: boolean; data: AuthUser }>('/user/me');
      const fetchedUser = res.data.data;
      if (fetchedUser && typeof window !== 'undefined') {
        const accessToken = localStorage.getItem('accessToken') || '';
        const refreshToken = localStorage.getItem('refreshToken') || '';
        if (accessToken) {
          setAuth(fetchedUser, { accessToken, refreshToken });
        }
      }
      return fetchedUser;
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// ---------------------------------------------------------------------------
// useUpdateProfile
// ---------------------------------------------------------------------------

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { user, setAuth } = useAuthStore();

  return useMutation({
    mutationFn: (body: { first_name?: string; last_name?: string; phone_number?: string }) =>
      api.patch<{ success: boolean; data: { first_name?: string; last_name?: string; phone_number?: string; avatar_url?: string } }>('/user/profile', body).then((r) => r.data.data),
    onSuccess: (updatedProfile) => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      if (user && updatedProfile) {
        const updatedUser: AuthUser = {
          ...user,
          profile: {
            ...user.profile,
            first_name: updatedProfile.first_name || user.profile?.first_name || '',
            last_name: updatedProfile.last_name || user.profile?.last_name || '',
            avatar_url: updatedProfile.avatar_url || user.profile?.avatar_url,
          },
        };
        const accessToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') || '' : '';
        const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') || '' : '';
        if (accessToken) {
          setAuth(updatedUser, { accessToken, refreshToken });
        }
      }
    },
  });
};

// ---------------------------------------------------------------------------
// useChangePassword
// ---------------------------------------------------------------------------

export const useChangePassword = () =>
  useMutation({
    mutationFn: ({ old_password, new_password }: { old_password: string; new_password: string }) =>
      api.patch<{ success: boolean }>('/user/change-password', { old_password, new_password })
        .then((r) => r.data),
  });
