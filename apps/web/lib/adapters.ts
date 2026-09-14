/**
 * lib/adapters.ts
 *
 * Transforms external API response shapes → the internal StoreProduct / StoreOrder
 * shape that every existing UI component already expects.
 *
 * This is the ONLY place that knows about both API shapes.
 * All UI components continue to receive StoreProduct with no changes needed.
 */

import type { StoreProduct, Category } from "@/lib/store";
import { centsToPrice } from "@/lib/formatters";

// ---------------------------------------------------------------------------
// External API types (as documented in the integration spec)
// ---------------------------------------------------------------------------

export type ApiVariant = {
  id: number;
  sku: string;
  color: string;
  color_hex: string;
  size: string;
  price_cents: number;
  compare_at_price_cents?: number | null;
  stock_quantity: number;
  image_url?: string;
  is_active: boolean;
};

export type ApiProductImage = {
  image_url: string;
};

export type ApiProduct = {
  id: number;
  title: string;
  slug: string;
  price?: string | number | null;
  compare_at?: string | number | null;
  price_cents?: number;
  compare_at_price_cents?: number | null;
  description?: string;
  thumbnail_url?: string;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  is_featured?: boolean;
  rating_avg?: number;
  reviews_count?: number;
  like_count?: number;
  material?: string;
  fit?: string;
  shipping_info?: string;
  return_policy?: string;
  category?: {
    id: number;
    name: string;
    slug?: string;
    parent_id?: number;
    parent?: { id: number; name: string; slug: string };
  };
  subcategory?: string | null;
  main_category?: string | null;
  brand?: { id: number; name: string };
  collection?: { id: number; name: string };
  images?: ApiProductImage[];
  variants?: ApiVariant[];
  created_at?: string;
  updated_at?: string;
};

export type ApiCartItem = {
  id: number;
  cart_id: number;
  product_id: number;
  quantity: number;
  price_at_time: number; // cents
  product?: {
    id: number;
    title: string;
    thumbnail_url?: string;
    category?: { id: number; name: string };
    brand?: { id: number; name: string };
  };
};

export type ApiOrder = {
  id: number;
  status: string;
  total_amount: string;
  subtotal_amount: string;
  discount_amount?: string;
  payment_method: string;
  email: string;
  phone?: string;
  notes?: string;
  shipping_first_name: string;
  shipping_last_name: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state?: string;
  shipping_zip_code?: string;
  shipping_country: string;
  items?: {
    product_id: number;
    quantity: number;
    price: string;
    product?: { id: number; title: string; thumbnail_url?: string };
  }[];
  payment?: {
    id: number;
    status: string;
    method: string;
    amount: string;
    stripe_session_id?: string;
  };
};

// ---------------------------------------------------------------------------
// mapApiProduct — API Product → StoreProduct (UI-compatible)
// ---------------------------------------------------------------------------

const COLOR_HEX_MAP: Record<string, string> = {
  black: "#000000",
  white: "#ffffff",
  green: "#22c55e",
  blue: "#3b82f6",
  red: "#ef4444",
  yellow: "#eab308",
  grey: "#6b7280",
  gray: "#6b7280",
  navy: "#1e3a8a",
  pink: "#ec4899",
  purple: "#a855f7",
  orange: "#f97316",
};

/**
 * Derive unique colors from all variants of a product.
 * Uses ALL variants (including inactive) so every color the admin created
 * is always visible in the storefront color selector.
 */
function deriveColors(variants: ApiVariant[]): { name: string; hex: string }[] {
  const seen = new Map<string, { name: string; hex: string }>();
  for (const v of variants) {
    const colorName = (v.color ?? "").trim();
    if (!colorName) continue;
    const normKey = colorName.toLowerCase();
    if (seen.has(normKey)) continue;
    // Resolve hex: prefer stored hex → fallback map → grey
    let hex = "#888888";
    if (v.color_hex && typeof v.color_hex === "string") {
      const cleanHex = v.color_hex.trim();
      if (
        cleanHex.startsWith("#") &&
        cleanHex !== "#888888" &&
        cleanHex !== "#00000000"
      ) {
        hex = cleanHex;
      } else {
        hex = COLOR_HEX_MAP[normKey] || cleanHex || "#888888";
      }
    } else {
      hex = COLOR_HEX_MAP[normKey] || "#888888";
    }
    seen.set(normKey, { name: colorName, hex });
  }
  return Array.from(seen.values());
}

/**
 * Derive unique sizes from all variants of a product.
 */
function deriveSizes(variants: ApiVariant[]): string[] {
  const order = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  const seen = new Set<string>();
  for (const v of variants) {
    if (v.size) seen.add(v.size);
  }
  const sizes = Array.from(seen);
  return sizes.sort((a, b) => {
    const ai = order.indexOf(a.toUpperCase());
    const bi = order.indexOf(b.toUpperCase());
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

/**
 * Map a real API badge/status to the badge type expected by UI.
 * is_featured → "New", status+badge not available → undefined
 */
function deriveBadge(p: ApiProduct): StoreProduct["badge"] | undefined {
  // The real API doesn't have a direct "badge" field — derive from metadata.
  if (p.is_featured) return "New";
  // Could add more heuristics here based on category name, etc.
  return undefined;
}

/**
 * Build a details[] array from product metadata (shown in accordions on PDP).
 */
function deriveDetails(p: ApiProduct): string[] {
  const details: string[] = [];
  if (p.material) details.push(`Material: ${p.material}`);
  if (p.fit) details.push(`Fit: ${p.fit}`);
  if (p.shipping_info) details.push(p.shipping_info);
  return details;
}

function isValidImageUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim().toLowerCase();
  if (trimmed === "" || trimmed === "null" || trimmed === "undefined")
    return false;
  if (
    trimmed.includes("example.com") ||
    trimmed.includes("placeholder.com") ||
    trimmed.includes("dummy")
  )
    return false;
  return true;
}

/**
 * Map a real API Product to the StoreProduct shape expected by all UI components.
 */
export function mapApiProduct(p: ApiProduct): StoreProduct {
  const variants = p.variants ?? [];
  const activeVariants = variants.filter((v) => v.is_active !== false);
  const firstVariant = activeVariants[0] ?? variants[0];

  const price =
    p.price !== undefined && p.price !== null && !isNaN(Number(p.price))
      ? Number(p.price)
      : p.price_cents !== undefined && p.price_cents > 0
        ? centsToPrice(p.price_cents)
        : firstVariant
          ? centsToPrice(firstVariant.price_cents)
          : 0;

  const compareAt =
    p.compare_at !== undefined &&
    p.compare_at !== null &&
    !isNaN(Number(p.compare_at))
      ? Number(p.compare_at)
      : p.compare_at_price_cents &&
          p.compare_at_price_cents > (p.price_cents || 0)
        ? centsToPrice(p.compare_at_price_cents)
        : firstVariant?.compare_at_price_cents &&
            firstVariant.compare_at_price_cents >
              (firstVariant.price_cents || 0)
          ? centsToPrice(firstVariant.compare_at_price_cents)
          : undefined;

  // Primary image (for Product Cards): thumbnail_url → first product image → first variant image
  const primaryImage =
    (isValidImageUrl(p.thumbnail_url) ? p.thumbnail_url! : null) ||
    (isValidImageUrl(p.images?.[0]?.image_url)
      ? p.images![0].image_url!
      : null) ||
    (isValidImageUrl(firstVariant?.image_url)
      ? firstVariant!.image_url!
      : null) ||
    "";

  const mappedVariants = (
    activeVariants.length ? activeVariants : variants
  ).map((v) => ({
    id: v.id,
    sku: v.sku,
    color: v.color,
    colorHex: v.color_hex,
    size: v.size,
    priceCents: v.price_cents,
    compareAtPriceCents: v.compare_at_price_cents ?? undefined,
    stockQuantity: v.stock_quantity,
    imageUrl: v.image_url ?? undefined,
    isActive: v.is_active,
  }));

  // Collect all unique non-empty image URLs (variant images, product thumbnail, gallery images)
  const gallerySet = new Set<string>();
  mappedVariants.forEach((v) => {
    if (v.imageUrl) gallerySet.add(v.imageUrl);
  });
  if (isValidImageUrl(p.thumbnail_url)) gallerySet.add(p.thumbnail_url!);
  p.images?.forEach((img) => {
    if (isValidImageUrl(img.image_url)) gallerySet.add(img.image_url!);
  });
  if (gallerySet.size === 0 && primaryImage) gallerySet.add(primaryImage);
  if (gallerySet.size === 0) gallerySet.add(primaryImage);

  // Category derivation → map DB category to internal Category union tags
  const catSlug = (p.category?.slug || "").toLowerCase();
  const parentSlug = (p.category?.parent?.slug || "").toLowerCase();
  const categories: Category[] = [];

  // The persisted parent relationship is the only gender classification truth.
  if (parentSlug === "men" || parentSlug === "women")
    categories.push(parentSlug);

  // "New" = featured or recently created (within 30 days)
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const createdAt = p.created_at ? new Date(p.created_at).getTime() : 0;
  if (p.is_featured || createdAt > thirtyDaysAgo) {
    categories.push("new");
  }

  return {
    id: String(p.id),
    slug: p.slug,
    name: p.title,
    price,
    compareAt,
    image: primaryImage,
    images: Array.from(gallerySet),
    categories,
    collection: p.brand?.name ?? "",
    subcategory: catSlug || undefined,
    categoryId: p.category?.id,
    brandId: p.brand?.id,
    collectionId: p.collection?.id,
    mainCategory:
      parentSlug === "men" || parentSlug === "women" ? parentSlug : undefined,
    // Derive colors/sizes from ALL variants so every color the admin added
    // is visible — even if some sizes are temporarily inactive.
    colors: deriveColors(variants.length ? variants : activeVariants),
    sizes: deriveSizes(variants.length ? variants : activeVariants),
    description: p.description ?? "",
    details: deriveDetails(p),
    badge: deriveBadge(p),
    variants: mappedVariants,
    createdAt: p.created_at ?? new Date().toISOString(),
    updatedAt: p.updated_at ?? new Date().toISOString(),
  };
}

/**
 * Map an array of API products to StoreProduct array.
 */
export function mapApiProducts(products: ApiProduct[]): StoreProduct[] {
  return products.map(mapApiProduct);
}

/**
 * Map an API cart item to a format the CartContext can work with.
 * Returns the product details merged in StoreProduct format.
 */
export function mapApiCartItemProduct(item: ApiCartItem): StoreProduct | null {
  if (!item.product) return null;
  // Construct a minimal StoreProduct for display in the cart
  return {
    id: String(item.product.id),
    slug: String(item.product.id), // no slug in cart item response
    name: item.product.title,
    price: centsToPrice(item.price_at_time),
    image: item.product.thumbnail_url ?? "",
    categories: [],
    collection: item.product.brand?.name ?? "",
    colors: [],
    sizes: [],
    description: "",
    details: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
