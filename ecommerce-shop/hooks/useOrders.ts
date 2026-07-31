/**
 * hooks/useOrders.ts
 *
 * TanStack Query v5 hooks for orders and checkout.
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ApiOrder } from '@/lib/adapters';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CheckoutBody = {
  items: { product_id: number; quantity: number }[];
  payment_method: string;
  email: string;
  phone: string;
  shipping_first_name: string;
  shipping_last_name: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state?: string;
  shipping_zip_code?: string;
  shipping_country: string;
  coupon_code?: string;
  notes?: string;
};

type OrdersResponse = {
  success: boolean;
  data: ApiOrder[];
};

type SingleOrderResponse = {
  success: boolean;
  data: ApiOrder;
};

type CheckoutResponse = {
  success: boolean;
  data: {
    orderId: number;
    paymentId: number;
    total: string;
    status: string;
  };
};

// ---------------------------------------------------------------------------
// useCreateOrder — POST /orders/checkout
// ---------------------------------------------------------------------------

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderData: CheckoutBody) =>
      api
        .post<CheckoutResponse>('/orders/checkout', orderData)
        .then((r) => r.data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

// ---------------------------------------------------------------------------
// useOrders — GET /orders/checkouts (Customer Orders)
// ---------------------------------------------------------------------------

export const useOrders = () => {
  const isAuthed =
    typeof window !== 'undefined'
      ? !!(localStorage.getItem('user_token') || localStorage.getItem('accessToken'))
      : false;
  return useQuery({
    queryKey: ['orders'],
    queryFn: () =>
      api.get<OrdersResponse>('/orders/checkouts').then((r) => r.data.data),
    enabled: isAuthed,
    staleTime: 0,
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });
};

// ---------------------------------------------------------------------------
// useAdminOrders — GET /orders/admin/all (Admin All Orders)
// ---------------------------------------------------------------------------

export const useAdminOrders = () => {
  const isAuthed =
    typeof window !== 'undefined'
      ? !!(localStorage.getItem('admin_token') || localStorage.getItem('accessToken'))
      : false;
  return useQuery({
    queryKey: ['admin-orders'],
    queryFn: () =>
      api.get<{ success: boolean; data: { orders?: ApiOrder[]; rows?: ApiOrder[] } | ApiOrder[] }>('/orders/admin/all', { params: { limit: 100 } }).then((r) => {
        const raw = r.data?.data;
        if (Array.isArray(raw)) return raw;
        return raw?.orders ?? raw?.rows ?? [];
      }),
    enabled: isAuthed,
    staleTime: 0,
    refetchInterval: 4000,
    refetchOnWindowFocus: true,
  });
};

// ---------------------------------------------------------------------------
// useOrder — GET /orders/:orderId
// ---------------------------------------------------------------------------

export const useOrder = (orderId: number | string | null | undefined) =>
  useQuery({
    queryKey: ['order', orderId],
    queryFn: () =>
      api
        .get<SingleOrderResponse>(`/orders/${orderId}`)
        .then((r) => r.data.data),
    enabled: !!orderId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
