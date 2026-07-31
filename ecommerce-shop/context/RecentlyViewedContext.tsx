"use client";

/**
 * context/RecentlyViewedContext.tsx
 *
 * ⚠️  EXPORTED HOOK API IS UNCHANGED — all UI components continue to work.
 *
 * Added: When authenticated, also tracks product views via POST /recently-viewed API.
 * localStorage remains the source of truth for the UI (fast, no loading state).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { api } from "@/lib/api";

const KEY = "sahmlot.recentlyViewed.v1";
const MAX = 8;

type Ctx = {
  ids: string[];
  push: (id: string) => void;
  clear: () => void;
};

const RecentlyViewedContext = createContext<Ctx | null>(null);

const isAuthed = () =>
  typeof window !== "undefined" && !!localStorage.getItem("accessToken");

export const RecentlyViewedProvider = ({ children }: { children: ReactNode }) => {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIds(JSON.parse(raw));
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {}
  }, [ids]);

  const push = useCallback((id: string) => {
    // Update localStorage immediately (no loading state)
    setIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, MAX));

    // Fire-and-forget API tracking when authenticated
    if (isAuthed()) {
      const numericId = parseInt(id, 10);
      if (!isNaN(numericId)) {
        api.post("/recently-viewed", { product_id: numericId }).catch(() => {
          // Silently ignore — tracking failure should never break the UI
        });
      }
    }
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(() => ({ ids, push, clear }), [ids, push, clear]);

  return (
    <RecentlyViewedContext.Provider value={value}>
      {children}
    </RecentlyViewedContext.Provider>
  );
};

export const useRecentlyViewed = () => {
  const ctx = useContext(RecentlyViewedContext);
  if (!ctx) throw new Error("useRecentlyViewed must be used within RecentlyViewedProvider");
  return ctx;
};
