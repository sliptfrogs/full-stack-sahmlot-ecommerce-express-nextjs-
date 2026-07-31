/**
 * hooks/usePayment.ts
 *
 * TanStack Query v5 hooks for Stripe payment checkout.
 *
 * Full payment flow:
 * 1. POST /orders/checkout → orderId
 * 2. POST /payment/checkout { orderId } → checkoutUrl
 * 3. window.location.href = checkoutUrl  (redirect to Stripe)
 * 4. User pays → Stripe redirects to /payment/success?session_id=...
 * 5. Poll /payment/order/:orderId until status !== PENDING
 */

'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type CheckoutSessionResponse = {
  success: boolean;
  data: {
    orderId: number;
    paymentId: number;
    sessionId: string;
    checkoutUrl: string;
    amount: number;
    currency: string;
    paymentStatus: string;
  };
};

type PaymentStatusResponse = {
  success: boolean;
  data: {
    paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED';
    method: string;
    amount: string;
  };
};

// ---------------------------------------------------------------------------
// useCreateCheckoutSession
// Redirects to Stripe on success.
// ---------------------------------------------------------------------------

export const useCreateCheckoutSession = () =>
  useMutation({
    mutationFn: (orderId: number) =>
      api
        .post<CheckoutSessionResponse>('/payment/checkout', { orderId })
        .then((r) => r.data.data),
    onSuccess: (data) => {
      if (typeof window !== 'undefined') {
        window.location.href = data.checkoutUrl;
      }
    },
  });

// ---------------------------------------------------------------------------
// usePaymentStatus
// Polls every 3s while payment is PENDING.
// ---------------------------------------------------------------------------

export const usePaymentStatus = (orderId: number | string | null | undefined) =>
  useQuery({
    queryKey: ['payment', orderId],
    queryFn: () =>
      api
        .get<PaymentStatusResponse>(`/payment/order/${orderId}`)
        .then((r) => r.data.data),
    enabled: !!orderId,
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.paymentStatus === 'PENDING' ? 3000 : false;
    },
  });
