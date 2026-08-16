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

"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { StoreProduct } from "@/lib/store";

// Re-export for convenience (unchanged)
export type { StoreProduct as Product };

const EVENT = "sahmlot:products-updated";

export type UseProductsOptions = {
  category?: string;
  categories?: string[] | string;
  subcategory?: string;
  subcategories?: string[] | string;
  sort?: string;
  search?: string;
  collection?: string;
  collectionId?: number | string;
  brands?: number[] | string[] | string;
  availability?: string;
  minRating?: number;
  badge?: string;
  badges?: string[] | string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[] | string;
  colors?: string[] | string;
  page?: number;
  limit?: number;
};

export type UseProductsResult = {
  products: StoreProduct[];
  total: number;
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

// ---------------------------------------------------------------------------
// Map internal options → external API params
// API Spec: /v1/api/product/search?size=L,M&color=Black,Yellow,Green&min_price=0&max_price=500&sort_by=recommended&page=1&limit=20
// ---------------------------------------------------------------------------

function buildExternalParams(
  opts: UseProductsOptions,
): Record<string, string | number> {
  const params: Record<string, string | number> = {};

  if (opts.search) params["q"] = opts.search;
  if (opts.category && opts.category !== "all")
    params["category"] = opts.category;
  if (opts.categories) {
    // API supports name-based matching via 'category' param (ILIKE match on name/slug/main_category).
    // 'categories' param expects numeric IDs. So if these are string names from the
    // FilterDrawer, send the first one as 'category' (only if no category already set).
    const catArr = Array.isArray(opts.categories)
      ? opts.categories
      : [opts.categories];
    if (catArr.length > 0 && !params["category"]) {
      params["category"] = catArr[0];
    }
  }
  if (opts.subcategory) params["subcategory"] = opts.subcategory;
  if (opts.subcategories) {
    params["subcategories"] = Array.isArray(opts.subcategories)
      ? opts.subcategories.join(",")
      : opts.subcategories;
  }
  if (opts.collection) params["collection"] = opts.collection;
  if (opts.collectionId) params["collection_id"] = opts.collectionId;
  if (opts.brands) {
    params["brand_id"] = Array.isArray(opts.brands)
      ? opts.brands.join(",")
      : opts.brands;
  }
  if (opts.availability) params["availability"] = opts.availability;
  if (opts.minRating !== undefined) params["min_rating"] = opts.minRating;
  if (opts.badge) params["badge"] = opts.badge;
  if (opts.badges) {
    // API supports 'badge' as a single string param — send the first one
    const badgeArr = Array.isArray(opts.badges) ? opts.badges : [opts.badges];
    if (badgeArr.length > 0 && !params["badge"]) {
      params["badge"] = badgeArr[0];
    }
  }

  if (opts.minPrice !== undefined) params["min_price"] = opts.minPrice;
  if (opts.maxPrice !== undefined) params["max_price"] = opts.maxPrice;

  if (opts.sizes) {
    params["size"] = Array.isArray(opts.sizes)
      ? opts.sizes.join(",")
      : opts.sizes;
  }

  if (opts.colors) {
    params["color"] = Array.isArray(opts.colors)
      ? opts.colors.join(",")
      : opts.colors;
  }

  if (opts.page !== undefined) params["page"] = opts.page;
  if (opts.limit !== undefined) params["limit"] = opts.limit;

  // Sort mapping: internal sort → external sort_by
  // API accepts: recommended, newest, most_popular, top_rated, low_to_high, high_to_low
  if (opts.sort) {
    switch (opts.sort) {
      case "price-asc":
      case "price-low":
        params["sort_by"] = "low_to_high";
        break;
      case "price-desc":
      case "price-high":
        params["sort_by"] = "high_to_low";
        break;
      case "new":
      case "newest":
        params["sort_by"] = "newest";
        break;
      case "popular":
        params["sort_by"] = "most_popular";
        break;
      case "rating":
        params["sort_by"] = "top_rated";
        break;
      case "discount-high":
        params["sort_by"] = "high_to_low";
        break;
      case "discount-low":
        params["sort_by"] = "low_to_high";
        break;
      case "recommend":
      case "featured":
        params["sort_by"] = "recommended";
        break;
      // Don't set a default — let the API use its own default
    }
  }

  return params;
}

// ---------------------------------------------------------------------------
// emitProductsUpdated — broadcast cache-bust event (unchanged interface)
// ---------------------------------------------------------------------------

export const emitProductsUpdated = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT));
  }
};

// ---------------------------------------------------------------------------
// useProducts — simple hook, returns StoreProduct[] (unchanged signature)
import { useProductsQuery } from "./useProducts";

// ---------------------------------------------------------------------------
// useProducts — simple hook, returns StoreProduct[] (cached & deduplicated)
// ---------------------------------------------------------------------------

export const useProducts = (
  options: UseProductsOptions = {},
): StoreProduct[] => {
  const params = buildExternalParams(options);
  const query = useProductsQuery(params);
  return query.data?.products ?? [];
};

// ---------------------------------------------------------------------------
// useProductsDetailed — extended hook with loading / error / refresh
// (cached & deduplicated)
// ---------------------------------------------------------------------------

export const useProductsDetailed = (
  options: UseProductsOptions = {},
): UseProductsResult => {
  const params = buildExternalParams(options);
  const query = useProductsQuery(params);
  return {
    products: query.data?.products ?? [],
    total: query.data?.total ?? 0,
    loading: query.isLoading,
    error: query.isError
      ? query.error instanceof Error
        ? query.error.message
        : "Failed to fetch products"
      : null,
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
    queryClient.invalidateQueries({ queryKey: ["products"] });
  }, [queryClient]);
};
