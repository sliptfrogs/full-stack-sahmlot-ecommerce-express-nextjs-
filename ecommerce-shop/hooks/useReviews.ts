/**
 * hooks/useReviews.ts
 *
 * TanStack Query v5 hooks for product reviews.
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Review = {
  id: number;
  rating: number;
  comment: string;
  user: {
    id: number;
    email: string;
    profile?: { first_name?: string; last_name?: string };
  };
};

type ReviewsResponse = {
  success: boolean;
  data: Review[];
};

export type CreateReviewBody = {
  product_id: number;
  rating: number;
  comment: string;
};

// ---------------------------------------------------------------------------
// useReviews — GET /review/:productId
// ---------------------------------------------------------------------------

export const useReviews = (productId: number | string | null | undefined) =>
  useQuery({
    queryKey: ['reviews', productId],
    queryFn: () =>
      api
        .get<ReviewsResponse>(`/review/${productId}`)
        .then((r) => r.data.data),
    enabled: !!productId,
    staleTime: 1000 * 60 * 5,
  });

// ---------------------------------------------------------------------------
// useCreateReview — POST /review
// ---------------------------------------------------------------------------

export const useCreateReview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateReviewBody) =>
      api.post<{ success: boolean; data: Review }>('/review', body).then((r) => r.data),
    onSuccess: (_, { product_id }) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', product_id] });
      queryClient.invalidateQueries({ queryKey: ['product', product_id] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
