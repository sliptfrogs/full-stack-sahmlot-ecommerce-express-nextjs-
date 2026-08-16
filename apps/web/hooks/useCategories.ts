/**
 * hooks/useCategories.ts
 *
 * TanStack Query v5 hooks for categories, brands, and collections.
 */

"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ApiCategory = {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  is_active: boolean;
  children?: ApiCategory[];
};
export type ApiBrand = { id: number; name: string };
export type ApiCollection = {
  id: number;
  name: string;
  slug?: string;
  tagline?: string;
};

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

export const useCategories = () =>
  useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      api
        .get<{ success: boolean; data: ApiCategory[] }>("/category")
        .then((r) => r.data.data),
    staleTime: 1000 * 60 * 10,
  });

export const useCategoryTree = () =>
  useQuery({
    queryKey: ["category-tree"],
    queryFn: () =>
      api
        .get<{ success: boolean; data: ApiCategory[] }>("/category/tree")
        .then((r) => r.data.data),
    staleTime: 1000 * 60 * 10,
  });

export type ProductFacets = {
  sortOptions: { label: string; value: string }[];
  sizes: string[];
  colors: string[];
  priceRange: { min_price: number; max_price: number };
  mainCategory: { id: number; name: string; slug: string };
  categories: Pick<ApiCategory, "id" | "name" | "slug" | "parent_id">[];
  brands: { id: number; name: string }[];
  collections: { id: number; name: string; slug?: string }[];
  badges: string[];
  availability: { inStock: number; outOfStock: number };
};

export const useProductFacets = (
  category: "men" | "women",
  subcategory?: string,
) =>
  useQuery({
    queryKey: ["product-facets", { category, subcategory }],
    queryFn: () =>
      api
        .get<{ success: boolean; data: ProductFacets }>(
          "/product/filter-options",
          { params: { category, ...(subcategory ? { subcategory } : {}) } },
        )
        .then((r) => r.data.data),
    staleTime: 1000 * 60 * 2,
  });

export const useBrands = () =>
  useQuery({
    queryKey: ["brands"],
    queryFn: () =>
      api
        .get<{ success: boolean; data: ApiBrand[] }>("/brand")
        .then((r) => r.data.data),
    staleTime: 1000 * 60 * 10,
  });

export const useCollections = () =>
  useQuery({
    queryKey: ["collections"],
    queryFn: () =>
      api
        .get<{ success: boolean; data: ApiCollection[] }>("/collection")
        .then((r) => r.data.data),
    staleTime: 1000 * 60 * 10,
  });
