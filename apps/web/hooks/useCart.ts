/**
 * hooks/useCart.ts
 *
 * TanStack Query v5 hooks for the Express Cart API.
 * Cart items are synced and fetched directly from backend API endpoints.
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type CartResponse = {
  success: boolean;
  data: unknown;
};

const checkAuthed = () => {
  if (typeof window === 'undefined') return false;
  return (
    !!localStorage.getItem('accessToken') ||
    !!localStorage.getItem('user_token') ||
    !!localStorage.getItem('token')
  );
};

// ---------------------------------------------------------------------------
// useCartQuery — fetch current user's active cart from API
// ---------------------------------------------------------------------------

export const useCartQuery = () => {
  const isAuthed = checkAuthed();
  return useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const res = await api.get<CartResponse>('/cart');
      return res.data.data;
    },
    enabled: isAuthed,
    staleTime: 0, // always re-fetch fresh cart data
  });
};

// ---------------------------------------------------------------------------
// useAddToCart — POST /cart/add
// ---------------------------------------------------------------------------

export const useAddToCart = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ product_id, quantity, variant_id }: { product_id: number; quantity: number; variant_id?: number }) =>
      api.post<CartResponse>('/cart/add', { product_id, quantity, variant_id }).then((r) => r.data.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });
};

// ---------------------------------------------------------------------------
// useUpdateCartItem — PATCH /cart (takes { productId, quantity })
// ---------------------------------------------------------------------------

export const useUpdateCartItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: number; quantity: number }) =>
      api.patch<CartResponse>('/cart', { productId, quantity }).then((r) => r.data.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });
};

// ---------------------------------------------------------------------------
// useRemoveCartItem — DELETE /cart/remove/:id
// ---------------------------------------------------------------------------

export const useRemoveCartItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (productId: number) =>
      api.delete<CartResponse>(`/cart/remove/${productId}`).then((r) => r.data.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });
};

// ---------------------------------------------------------------------------
// useClearCart — DELETE /cart/clear
// ---------------------------------------------------------------------------

export const useClearCart = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete<CartResponse>('/cart/clear').then((r) => r.data.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  });
};
