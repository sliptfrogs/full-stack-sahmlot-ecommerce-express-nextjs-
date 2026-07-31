/**
 * hooks/useCategories.ts
 *
 * TanStack Query v5 hooks for categories, brands, and collections.
 */

'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ApiCategory = { id: number; name: string };
export type ApiBrand = { id: number; name: string };
export type ApiCollection = { id: number; name: string; slug?: string; tagline?: string };

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: () =>
      api
        .get<{ success: boolean; data: ApiCategory[] }>('/category')
        .then((r) => r.data.data),
    staleTime: 1000 * 60 * 10,
  });

export const useBrands = () =>
  useQuery({
    queryKey: ['brands'],
    queryFn: () =>
      api
        .get<{ success: boolean; data: ApiBrand[] }>('/brand')
        .then((r) => r.data.data),
    staleTime: 1000 * 60 * 10,
  });

export const useCollections = () =>
  useQuery({
    queryKey: ['collections'],
    queryFn: () =>
      api
        .get<{ success: boolean; data: ApiCollection[] }>('/collection')
        .then((r) => r.data.data),
    staleTime: 1000 * 60 * 10,
  });
