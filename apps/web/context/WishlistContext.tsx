"use client";

/**
 * context/WishlistContext.tsx
 *
 * ⚠️  EXPORTED HOOK API IS UNCHANGED — all UI components continue to work.
 *
 * Refactored internals:
 * - When authenticated: syncs wishlist operations to the remote API via TanStack hooks
 * - When not authenticated: localStorage-only fallback (same behavior as before)
 * - `ids` is derived from the API response when authenticated, localStorage when not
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
import { useWishlistQuery, useToggleWishlist } from "@/hooks/useWishlist";

// ---------------------------------------------------------------------------
// Types (UNCHANGED)
// ---------------------------------------------------------------------------

type WishlistContextValue = {
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  count: number;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);
const STORAGE_KEY = "sahmlot.wishlist.v1";

const isAuthed = () =>
  typeof window !== "undefined" &&
  (!!localStorage.getItem("user_token") ||
   !!localStorage.getItem("accessToken") ||
   !!localStorage.getItem("token"));

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  // Local IDs for non-authenticated users (localStorage)
  const [localIds, setLocalIds] = useState<string[]>([]);

  // Remote wishlist (only active when authenticated)
  const { data: remoteWishlist } = useWishlistQuery();
  const { mutate: toggleRemote } = useToggleWishlist();

  // Hydrate local IDs from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLocalIds(JSON.parse(raw));
      }
    } catch { /* ignore */ }
  }, []);

  // Persist local IDs to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localIds));
    } catch { /* ignore */ }
  }, [localIds]);

  // When authenticated, derive IDs from the remote API data
  // When not authenticated, fall back to localStorage
  const ids = useMemo(() => {
    if (isAuthed() && Array.isArray(remoteWishlist)) {
      return remoteWishlist.map((item: { product_id?: number | string; id?: number | string } | string | number) => {
        if (typeof item === 'object' && item !== null) {
          return String(item.product_id ?? item.id);
        }
        return String(item);
      });
    }
    return localIds;
  }, [remoteWishlist, localIds]);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const toggle = useCallback(
    (id: string) => {
      const inList = ids.includes(id);
      if (isAuthed()) {
        // Optimistically update local state
        setLocalIds((prev) =>
          inList ? prev.filter((x) => x !== id) : [...prev, id],
        );
        // Sync to API
        const numericId = parseInt(id, 10);
        if (!isNaN(numericId)) {
          toggleRemote({ product_id: numericId, isInWishlist: inList });
        }
      } else {
        // localStorage only
        setLocalIds((prev) =>
          inList ? prev.filter((x) => x !== id) : [...prev, id],
        );
      }
    },
    [ids, toggleRemote],
  );

  const remove = useCallback(
    (id: string) => {
      setLocalIds((prev) => prev.filter((x) => x !== id));
      if (isAuthed()) {
        const numericId = parseInt(id, 10);
        if (!isNaN(numericId)) {
          toggleRemote({ product_id: numericId, isInWishlist: true });
        }
      }
    },
    [toggleRemote],
  );

  const clear = useCallback(() => setLocalIds([]), []);

  const value = useMemo(
    () => ({ ids, has, toggle, remove, clear, count: ids.length }),
    [ids, has, toggle, remove, clear],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
};
