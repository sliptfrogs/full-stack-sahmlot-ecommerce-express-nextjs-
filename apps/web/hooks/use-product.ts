/**
 * hooks/use-product.ts
 *
 * ⚠️  INTERNAL SIGNATURE UNCHANGED — returns { product, loading, error }
 *
 * Fetches single product directly from GET /product/:id or /product/:slug.
 * If search is used, retrieves the full product detail via GET /product/:id.
 */

'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { mapApiProduct, type ApiProduct } from '@/lib/adapters';
import type { StoreProduct } from '@/lib/store';

export type UseProductResult = {
  product: StoreProduct | null;
  loading: boolean;
  error: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractProductsArray(data: any): ApiProduct[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.products)) return data.products;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.data)) return data.data;
  return [];
}

function findMatchingProduct(products: ApiProduct[], target: string): ApiProduct | null {
  const normTarget = target.toLowerCase().trim();
  const slugifiedTarget = normTarget.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return (
    products.find((p) => {
      const pSlug = (p.slug || '').toLowerCase();
      const pId = String(p.id).toLowerCase();
      const pTitleSlug = (p.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return (
        pSlug === normTarget ||
        pSlug === slugifiedTarget ||
        pId === normTarget ||
        pTitleSlug === slugifiedTarget
      );
    }) ?? null
  );
}

export const useProduct = (slugOrId: string | null | undefined): UseProductResult => {
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slugOrId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchProduct = async () => {
      setLoading(true);
      setError(null);

      // Attempt 1: Direct GET /product/:id or GET /product/:slug
      try {
        const res = await api.get<{ success: boolean; data: ApiProduct }>(
          `/product/${encodeURIComponent(slugOrId)}`
        );
        if (res.data?.data && !cancelled) {
          setProduct(mapApiProduct(res.data.data));
          setLoading(false);
          return;
        }
      } catch {
        /* proceed to search */
      }

      // Attempt 2: GET /product/search with q parameter, then fetch exact ID
      try {
        const searchRes = await api.get('/product/search', {
          params: { q: slugOrId, limit: 10 },
        });

        const rawList = extractProductsArray(searchRes.data?.data);
        const match = findMatchingProduct(rawList, slugOrId) ?? rawList[0];

        if (match && match.id) {
          // Fetch full detailed product by ID (e.g. GET /product/2)
          try {
            const detailRes = await api.get<{ success: boolean; data: ApiProduct }>(
              `/product/${match.id}`
            );
            if (detailRes.data?.data && !cancelled) {
              setProduct(mapApiProduct(detailRes.data.data));
              setLoading(false);
              return;
            }
          } catch {
            // If detail request fails, use match directly
            if (!cancelled) {
              setProduct(mapApiProduct(match));
              setLoading(false);
              return;
            }
          }
        }
      } catch {
        /* proceed */
      }

      // Attempt 3: GET /product (list all products to find by ID or slug)
      try {
        const listRes = await api.get('/product', { params: { limit: 50 } });
        const rawList = extractProductsArray(listRes.data?.data);
        const match = findMatchingProduct(rawList, slugOrId);

        if (match && match.id) {
          try {
            const detailRes = await api.get<{ success: boolean; data: ApiProduct }>(
              `/product/${match.id}`
            );
            if (detailRes.data?.data && !cancelled) {
              setProduct(mapApiProduct(detailRes.data.data));
              setLoading(false);
              return;
            }
          } catch {
            if (!cancelled) {
              setProduct(mapApiProduct(match));
              setLoading(false);
              return;
            }
          }
        }
      } catch {
        /* proceed */
      }

      if (!cancelled) {
        setLoading(false);
      }
    };

    fetchProduct();
    return () => {
      cancelled = true;
    };
  }, [slugOrId]);

  return { product, loading, error };
};
