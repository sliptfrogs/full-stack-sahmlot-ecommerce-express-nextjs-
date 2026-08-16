/**
 * hooks/useProducts.ts
 *
 * TanStack Query v5 hooks for the external Products API.
 * These are the raw data-fetching hooks; use-products.ts wraps them
 * to maintain the existing StoreProduct return type for all UI components.
 */

'use client';

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { mapApiProduct, mapApiProducts, type ApiProduct } from '@/lib/adapters';
import type { StoreProduct } from '@/lib/store';

// ---------------------------------------------------------------------------
// API response types
// ---------------------------------------------------------------------------

type ProductSearchResponse = {
  success: boolean;
  data: {
    products: ApiProduct[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

type SingleProductResponse = {
  success: boolean;
  data: ApiProduct;
};

// ---------------------------------------------------------------------------
// Search params — mirrors the external API's query params
// ---------------------------------------------------------------------------

export type ProductSearchParams = {
  q?: string;
  category_id?: number;
  brand_id?: number;
  collection_id?: number;
  status?: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  is_featured?: boolean;
  min_price?: number;
  max_price?: number;
  page?: number;
  limit?: number;
  sort_by?: 'created_at' | 'title' | 'rating_avg' | 'like_count';
  sort_order?: 'ASC' | 'DESC';
  // Legacy params from internal routing (mapped in use-products.ts)
  category?: string;
  subcategory?: string;
  subcategories?: string[] | string;
  sort?: string;
  search?: string;
  collection?: string;
  badge?: string;
  minPrice?: number;
  maxPrice?: number;
};

// ---------------------------------------------------------------------------
// useProducts — paginated search/filter
// ---------------------------------------------------------------------------

export const useProductsQuery = (params: ProductSearchParams = {}) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () =>
      api
        .get<ProductSearchResponse>('/product/search', { params })
        .then((r) => ({
          ...r.data.data,
          products: mapApiProducts(r.data.data.products),
        })),
    staleTime: 1000 * 60 * 2,
    select: (data) => data,
  });

// ---------------------------------------------------------------------------
// useInfiniteProducts — infinite scroll
// ---------------------------------------------------------------------------

export const useInfiniteProductsQuery = (params: Omit<ProductSearchParams, 'page'> = {}) =>
  useInfiniteQuery({
    queryKey: ['products-infinite', params],
    queryFn: ({ pageParam = 1 }) =>
      api
        .get<ProductSearchResponse>('/product/search', {
          params: { ...params, page: pageParam, limit: 12 },
        })
        .then((r) => ({
          ...r.data.data,
          products: mapApiProducts(r.data.data.products),
        })),
    getNextPageParam: (last) =>
      last.page < last.totalPages ? last.page + 1 : undefined,
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2,
  });

// ---------------------------------------------------------------------------
// useProductById — single product by numeric ID
// ---------------------------------------------------------------------------

export const useProductByIdQuery = (id: number | string | null | undefined) =>
  useQuery({
    queryKey: ['product', id],
    queryFn: () =>
      api
        .get<SingleProductResponse>(`/product/${id}`)
        .then((r) => mapApiProduct(r.data.data)),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    select: (data): StoreProduct => data,
  });

// ---------------------------------------------------------------------------
// Create product payload matching POST /product endpoint
// ---------------------------------------------------------------------------

export type CreateProductPayload = {
  title: string;
  slug: string;
  description?: string;
  category_id?: number;
  brand_id?: number;
  collection_id?: number;
  created_by?: number;
  material?: string;
  fit?: string;
  fabric_weight?: string;
  care_instruction?: string;
  shipping_info?: string;
  return_policy?: string;
  minimum_order_quantity?: number;
  thumbnail_url?: string;
  status?: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  is_featured?: boolean;
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateProductPayload) =>
      api.post<{ success: boolean; data: ApiProduct }>('/product', body).then((r) => r.data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

