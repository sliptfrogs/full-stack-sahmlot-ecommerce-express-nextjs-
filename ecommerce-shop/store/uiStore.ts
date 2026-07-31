/**
 * store/uiStore.ts
 *
 * Zustand store for client-only UI state:
 * - Cart drawer open/close
 * - Any modal visibility that doesn't belong to server state
 */

import { create } from 'zustand';

type UIStore = {
  cartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
};

export const useUIStore = create<UIStore>((set) => ({
  cartOpen: false,
  openCart: () => set({ cartOpen: true }),
  closeCart: () => set({ cartOpen: false }),
  toggleCart: () => set((s) => ({ cartOpen: !s.cartOpen })),
}));
