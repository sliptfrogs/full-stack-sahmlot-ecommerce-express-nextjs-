/**
 * hooks/useWishlist.ts
 *
 * TanStack Query v5 hooks for the Express Wishlist API.
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const checkAuthed = () => {
  if (typeof window === 'undefined') return false;
  return (
    !!localStorage.getItem('accessToken') ||
    !!localStorage.getItem('user_token') ||
    !!localStorage.getItem('token')
  );
};

// ---------------------------------------------------------------------------
// useWishlistQuery — fetch user's wishlist from Express API
// ---------------------------------------------------------------------------

export const useWishlistQuery = () => {
  const isAuthed = checkAuthed();
  return useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      try {
        const res = await api.get('/wishlist');
        const data = res.data?.data;
        if (data?.wishlistProducts && Array.isArray(data.wishlistProducts)) {
          return data.wishlistProducts;
        }
        if (Array.isArray(data)) return data;
        return [];
      } catch {
        return [];
      }
    },
    enabled: isAuthed,
    staleTime: 0, // always re-fetch fresh wishlist data
  });
};

// ---------------------------------------------------------------------------
// useToggleWishlist — add (POST) or remove (DELETE) from Express Wishlist API
// ---------------------------------------------------------------------------

export const useToggleWishlist = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      product_id,
      isInWishlist,
    }: {
      product_id: number;
      isInWishlist: boolean;
    }) =>
      isInWishlist
        ? api.delete('/wishlist', { data: { product_id } })
        : api.post('/wishlist', { product_id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

// ---------------------------------------------------------------------------
// Favorites & Likes
// ---------------------------------------------------------------------------

export const useFavoritesQuery = () => {
  const isAuthed = checkAuthed();
  return useQuery({
    queryKey: ['favorites'],
    queryFn: () =>
      api.get('/favorite').then((r) => r.data.data),
    enabled: isAuthed,
    staleTime: 0,
  });
};

export const useToggleFavorite = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      product_id,
      isInFavorites,
    }: {
      product_id: number;
      isInFavorites: boolean;
    }) =>
      isInFavorites
        ? api.delete(`/favorite/${product_id}`)
        : api.post('/favorite', { product_id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });
};

export const useLikeProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      product_id,
      isLiked,
    }: {
      product_id: number;
      isLiked: boolean;
    }) =>
      isLiked
        ? api.delete('/like', { data: { product_id } })
        : api.post('/like', { product_id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  });
};
