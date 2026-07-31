/**
 * hooks/useAddress.ts
 *
 * TanStack Query v5 hooks for user address (upsert pattern — one address per user).
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Address = {
  id?: number;
  address_one: string;
  address_two?: string;
  city: string;
  state?: string;
  zip_code?: string;
  country: string;
};

type AddressResponse = {
  success: boolean;
  data: Address;
};

// ---------------------------------------------------------------------------
// useAddress — GET /address
// ---------------------------------------------------------------------------

export const useAddress = () => {
  const isAuthed =
    typeof window !== 'undefined' ? !!localStorage.getItem('accessToken') : false;
  return useQuery({
    queryKey: ['address'],
    queryFn: () =>
      api.get<AddressResponse>('/address').then((r) => r.data.data),
    enabled: isAuthed,
    retry: false, // 404 = no address yet — that's fine
    staleTime: 1000 * 60 * 5,
  });
};

// ---------------------------------------------------------------------------
// useUpsertAddress — PATCH /address (creates or updates)
// ---------------------------------------------------------------------------

export const useUpsertAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: Address) =>
      api.patch<AddressResponse>('/address', body).then((r) => r.data.data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['address'] }),
  });
};

// ---------------------------------------------------------------------------
// useDeleteAddress — DELETE /address
// ---------------------------------------------------------------------------

export const useDeleteAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete('/address'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['address'] }),
  });
};

// ---------------------------------------------------------------------------
// useTrackView — POST /recently-viewed (track product view)
// ---------------------------------------------------------------------------

export const useTrackView = () =>
  useMutation({
    mutationFn: (product_id: number) =>
      api.post('/recently-viewed', { product_id }),
  });
