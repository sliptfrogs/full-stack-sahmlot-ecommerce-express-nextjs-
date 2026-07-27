# 🎨 Sahmlot Frontend — Next.js 16 Web Application Documentation

Welcome to the frontend architecture and engineering documentation for the **Sahmlot E-Commerce Web Application**.

---

## 🚀 Tech Stack

- **Framework**: Next.js 16 (App Router + Turbopack)
- **Language**: TypeScript 5
- **Styling**: Vanilla CSS Modules + Tailwind CSS v4
- **State Management**:
  - TanStack Query v5 (Server Data Caching, Invalidation, & Sync)
  - Zustand (Client UI State, Drawers, Theme, & Sidebar)
- **Form Management**: Formik + Zod Validation Schema Adapter
- **Icons**: Lucide React
- **Notifications**: Sonner & Custom Toast

---

## 🎨 Architectural Design System

Sahmlot implements a **Luxury Editorial Square Design System**:
- **Borders & Radius**: Zero-radius square corners (`rounded-none`), high-contrast borders (`border border-border/80`).
- **Typography**:
  - `font-serif`: Google Roboto / Serif for editorial headlines and brand identity.
  - `font-sans`: Clean body typography for legibility.
  - `font-mono`: Monospace uppercase badges (`01 / ADMIN`, `ID: #102`).
- **Color Palette**: Curated dark & light modes with glassmorphic cards and high-contrast micro-animations.

---

## ⚡ Global Loading & Route Transition System

- **`app/loading.tsx`**: Global fallback UI displaying the square architectural emblem and pulsing progress line whenever Next.js suspends route data.
- **`components/NavigationProgress.tsx`**: Client-side top loading progress bar mounted in `ClientLayout.tsx` that triggers on every route change or search query update.
- **`app/product/[slug]/page.tsx`**: Rich 12-column architectural skeleton placeholder while product metadata is being fetched from the Express API.

---

## 📂 Component Directory Reference

### 🌐 Storefront Core Components
- `Header.tsx`: Responsive navigation header with search modal trigger, currency switcher, and cart drawer count.
- `HeroSection.tsx`: Senior square editorial hero slider with full detail images and callouts.
- `FeatureShowcase.tsx`: Senior 1:1 aspect-ratio square feature grid.
- `TopCategories.tsx`: Modern luxury category cards grid.
- `ProductCard.tsx`: Product card with dynamic price rendering, compare-at strikethrough badges, and quick-view trigger.
- `QuickViewModal.tsx`: High-contrast quick view modal with variant color & size pickers.
- `CollectionSlider.tsx`: Swiper collection lookbook carousel.

### 🛡️ Admin Portal Components (`/admin`)
- `AdminSidebar.tsx`: Collapsible square sidebar supporting tab navigation (`Overview`, `Products`, `Orders`, `Brands`, `Categories`, `Collections`, `Menus`).
- `AdminProductsTab.tsx`: Manage catalog items, search/filter, and trigger product creation/edits.
- `AdminProductModal.tsx`: Create or edit products with category/collection selectors and base `price` & `compare_at` inputs.
- `AdminCreateVariantModal.tsx`: Post size/color variants with SKU auto-generation.
- `AdminCollabBrandModal.tsx`: Manage partner marquee brands.

---

## 🔄 State & API Contexts

- **`CartContext.tsx`**: Manages active shopping bag state. Synchronizes directly with the Express API (`GET /v1/api/cart`, `POST /v1/api/cart/add`, `PATCH /v1/api/cart`, `DELETE /v1/api/cart/remove/:id`, `DELETE /v1/api/cart/clear`) via TanStack Query hooks in `useCart.ts`.
- **`WishlistContext.tsx`**: Manages wishlist state. Synchronizes directly with Express API (`GET /v1/api/wishlist`, `POST /v1/api/wishlist`, `DELETE /v1/api/wishlist`) via TanStack Query hooks in `useWishlist.ts`.
- **`authStore.ts`**: Zustand store holding user tokens and session data.
