"use client";

/**
 * components/QueryProvider.tsx
 *
 * Client-only wrapper for TanStack Query v5.
 * Must be a client component because QueryClient is stateful.
 * Also hydrates the Zustand auth store from localStorage on mount.
 */

import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useAuthStore } from "@/store/authStore";

const makeQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60, // 1 minute default
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });

// Singleton so the QueryClient is not re-created on every render
let browserQueryClient: QueryClient | undefined;

const getQueryClient = () => {
  if (typeof window === "undefined") {
    // Server: always create a new QueryClient
    return makeQueryClient();
  }
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
};

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();
  const hydrate = useAuthStore((s) => s.hydrate);

  // Hydrate auth store from localStorage on first render (client-side only)
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === "development" && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}
