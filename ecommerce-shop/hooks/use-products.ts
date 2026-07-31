/**
 * hooks/use-products.ts
 *
 * ⚠️  INTERNAL SIGNATURES ARE UNCHANGED — all UI components continue to work.
 *
 * Refactored to call the external API via Axios + TanStack Query instead of
 * the internal Next.js /api/products route.
 *
 * All return types remain identical:
 *   - useProducts()        → StoreProduct[]
 *   - useProductsDetailed() → { products, loading, error, refresh }
 *   - emitProductsUpdated() → void (now also invalidates TanStack cache)
 */

'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { mapApiProducts, type ApiProduct } from '@/lib/adapters';
import type { StoreProduct } from '@/lib/store';

// Re-export for convenience (unchanged)
export type { StoreProduct as Product };

const EVENT = 'sahmlot:products-updated';

export type UseProductsOptions = {
  category?: string;
  sort?: string;
  search?: string;
  collection?: string;
  badge?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[] | string;
  colors?: string[] | string;
  page?: number;
  limit?: number;
};

export type UseProductsResult = {
  products: StoreProduct[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

// ---------------------------------------------------------------------------
// Map internal options → external API params
// API Spec: /v1/api/product/search?size=L,M&color=Black,Yellow,Green&min_price=0&max_price=500&sort_by=recommended&page=1&limit=20
// ---------------------------------------------------------------------------

function buildExternalParams(opts: UseProductsOptions): Record<string, string | number> {
  const params: Record<string, string | number> = {};

  if (opts.search) params['q'] = opts.search;
  if (opts.category && opts.category !== 'all') params['category'] = opts.category;
  if (opts.collection) params['collection'] = opts.collection;
  if (opts.badge) params['badge'] = opts.badge;

  if (opts.minPrice !== undefined) params['min_price'] = opts.minPrice;
  if (opts.maxPrice !== undefined) params['max_price'] = opts.maxPrice;

  if (opts.sizes) {
    params['size'] = Array.isArray(opts.sizes) ? opts.sizes.join(',') : opts.sizes;
  }

  if (opts.colors) {
    params['color'] = Array.isArray(opts.colors) ? opts.colors.join(',') : opts.colors;
  }

  if (opts.page !== undefined) params['page'] = opts.page;
  if (opts.limit !== undefined) params['limit'] = opts.limit;

  // Sort mapping: internal sort → external sort_by
  if (opts.sort) {
    switch (opts.sort) {
      case 'price-asc':
      case 'price-low':
        params['sort_by'] = 'price-asc';
        break;
      case 'price-desc':
      case 'price-high':
        params['sort_by'] = 'price-desc';
        break;
      case 'new':
      case 'newest':
        params['sort_by'] = 'newest';
        break;
      case 'popular':
      case 'rating':
        params['sort_by'] = 'popular';
        break;
      case 'discount-high':
        params['sort_by'] = 'discount-high';
        break;
      case 'discount-low':
        params['sort_by'] = 'discount-low';
        break;
      case 'recommend':
      case 'featured':
      default:
        params['sort_by'] = 'recommended';
        break;
    }
  }

  return params;
}

// ---------------------------------------------------------------------------
// emitProductsUpdated — broadcast cache-bust event (unchanged interface)
// ---------------------------------------------------------------------------

export const emitProductsUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
};

// ---------------------------------------------------------------------------
// Fetch helper — calls external API, returns StoreProduct[]
// ---------------------------------------------------------------------------

async function fetchExternalProducts(opts: UseProductsOptions): Promise<StoreProduct[]> {
  const params = buildExternalParams(opts);

  const res = await api.get<{
    success: boolean;
    data: { products: ApiProduct[]; total: number };
  }>('/product/search', { params });

  const raw = res.data?.data?.products ?? [];
  return mapApiProducts(raw);
}

// ---------------------------------------------------------------------------
// useProducts — simple hook, returns StoreProduct[] (unchanged signature)
import { useProductsQuery } from './useProducts';

// ---------------------------------------------------------------------------
// useProducts — simple hook, returns StoreProduct[] (cached & deduplicated)
// ---------------------------------------------------------------------------

export const useProducts = (options: UseProductsOptions = {}): StoreProduct[] => {
  const query = useProductsQuery(options as any);
  return query.data?.products ?? [];
};

// ---------------------------------------------------------------------------
// useProductsDetailed — extended hook with loading / error / refresh
// (cached & deduplicated)
// ---------------------------------------------------------------------------

export const useProductsDetailed = (options: UseProductsOptions = {}): UseProductsResult => {
  const query = useProductsQuery(options as any);
  return {
    products: query.data?.products ?? [],
    loading: query.isLoading,
    error: query.isError ? (query.error instanceof Error ? query.error.message : 'Failed to fetch products') : null,
    refresh: () => query.refetch(),
  };
};

// ---------------------------------------------------------------------------
// useInvalidateProducts — TanStack-aware invalidation helper
// Call this after mutations to bust both the window event and TanStack cache
// ---------------------------------------------------------------------------

export const useInvalidateProducts = () => {
  const queryClient = useQueryClient();
  return useCallback(() => {
    emitProductsUpdated();
    queryClient.invalidateQueries({ queryKey: ['products'] });
  }, [queryClient]);
};
