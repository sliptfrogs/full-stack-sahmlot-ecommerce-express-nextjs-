/**
 * lib/store.ts
 *
 * A module-level singleton that acts as the server-side data layer.
 * Seeded from the static products list on first import.
 * In production swap these Maps for a real database (Prisma, Drizzle, etc.).
 *
 * Products stored here are ephemeral — they reset when the server process
 * restarts. During `next dev` they persist across hot-reloads.
 */

const seedProducts: any[] = [];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Category = "men" | "women" | "essentials" | "new";

export type StoreProductVariant = {
  id: number;
  sku: string;
  color: string;
  colorHex?: string;
  size: string;
  priceCents: number;
  compareAtPriceCents?: number | null;
  stockQuantity: number;
  imageUrl?: string;
  isActive?: boolean;
};

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAt?: number;
  image: string;
  images?: string[];
  categories: Category[];
  collection: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  description: string;
  details: string[];
  badge?: "New" | "Bestseller" | "Limited" | "Sale";
  variants?: StoreProductVariant[];
  createdAt: string;
  updatedAt: string;
};

export type CreateProductInput = Omit<StoreProduct, "id" | "createdAt" | "updatedAt">;
export type UpdateProductInput = Partial<CreateProductInput>;

export type StoreOrder = {
  id: string;
  items: {
    productId: string;
    productName: string;
    size: string;
    color: string;
    quantity: number;
    unitPrice: number;
  }[];
  contact: { email: string; phone: string };
  delivery: {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  subtotal: number;
  shipping: number;
  total: number;
  status: "pending" | "paid" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
};

// ---------------------------------------------------------------------------
// Singleton store initialisation
// ---------------------------------------------------------------------------

// Use globalThis so the maps survive Next.js hot-module replacement in dev.
declare global {
  // eslint-disable-next-line no-var
  var __sahmlot_products: Map<string, StoreProduct> | undefined;
  // eslint-disable-next-line no-var
  var __sahmlot_orders: Map<string, StoreOrder> | undefined;
}

function initProducts(): Map<string, StoreProduct> {
  const map = new Map<string, StoreProduct>();
  const now = new Date().toISOString();
  for (const p of seedProducts) {
    map.set(p.id, {
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      compareAt: p.compareAt,
      image: p.image,
      categories: p.categories as Category[],
      collection: p.collection,
      colors: p.colors,
      sizes: p.sizes,
      description: p.description,
      details: p.details,
      badge: p.badge,
      createdAt: now,
      updatedAt: now,
    });
  }
  return map;
}

if (!globalThis.__sahmlot_products) {
  globalThis.__sahmlot_products = initProducts();
}
if (!globalThis.__sahmlot_orders) {
  globalThis.__sahmlot_orders = new Map<string, StoreOrder>();
}

const productStore = globalThis.__sahmlot_products;
const orderStore = globalThis.__sahmlot_orders;

// ---------------------------------------------------------------------------
// ID helpers
// ---------------------------------------------------------------------------

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// ---------------------------------------------------------------------------
// Product CRUD
// ---------------------------------------------------------------------------

export function getAllProducts(): StoreProduct[] {
  return Array.from(productStore.values());
}

export function getProductById(id: string): StoreProduct | undefined {
  return productStore.get(id);
}

export function getProductBySlug(slug: string): StoreProduct | undefined {
  return Array.from(productStore.values()).find((p) => p.slug === slug);
}

export function createProduct(input: CreateProductInput): StoreProduct {
  const now = new Date().toISOString();
  const product: StoreProduct = {
    ...input,
    id: uid("p"),
    createdAt: now,
    updatedAt: now,
  };
  productStore.set(product.id, product);
  return product;
}

export function updateProduct(
  id: string,
  input: UpdateProductInput,
): StoreProduct | undefined {
  const existing = productStore.get(id);
  if (!existing) return undefined;
  const updated: StoreProduct = {
    ...existing,
    ...input,
    id,
    updatedAt: new Date().toISOString(),
  };
  productStore.set(id, updated);
  return updated;
}

export function deleteProduct(id: string): boolean {
  return productStore.delete(id);
}

// ---------------------------------------------------------------------------
// Product Queries (filter + sort)
// ---------------------------------------------------------------------------

export type ProductQuery = {
  category?: string;
  collection?: string;
  badge?: string;
  search?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "name" | "newest";
  minPrice?: number;
  maxPrice?: number;
};

export function queryProducts(q: ProductQuery): StoreProduct[] {
  let list = getAllProducts();

  // Category filter
  if (q.category && q.category !== "all") {
    if (q.category === "sale") {
      list = list.filter((p) => p.badge?.toLowerCase() === "sale");
    } else if (q.category === "new") {
      list = list.filter((p) => p.categories.includes("new"));
    } else if (q.category === "bestsellers") {
      list = list.filter((p) => p.badge?.toLowerCase() === "bestseller");
    } else if (q.category === "limited") {
      list = list.filter((p) => p.badge?.toLowerCase() === "limited");
    } else {
      list = list.filter((p) =>
        p.categories.includes(q.category as Category),
      );
    }
  }

  // Collection filter
  if (q.collection) {
    list = list.filter(
      (p) => p.collection.toLowerCase().replace(/\s+/g, "-") === q.collection,
    );
  }

  // Badge filter
  if (q.badge) {
    list = list.filter(
      (p) => p.badge?.toLowerCase() === q.badge!.toLowerCase(),
    );
  }

  // Search filter
  if (q.search) {
    const term = q.search.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.collection.toLowerCase().includes(term) ||
        p.categories.some((c) => c.includes(term)),
    );
  }

  // Price range
  if (q.minPrice !== undefined) {
    list = list.filter((p) => p.price >= q.minPrice!);
  }
  if (q.maxPrice !== undefined) {
    list = list.filter((p) => p.price <= q.maxPrice!);
  }

  // Sort
  switch (q.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "name":
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "newest":
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      break;
    // 'featured' — no sort, preserve insertion order
  }

  return list;
}

// ---------------------------------------------------------------------------
// Order CRUD
// ---------------------------------------------------------------------------

export function createOrder(
  input: Omit<StoreOrder, "id" | "createdAt" | "status">,
): StoreOrder {
  const order: StoreOrder = {
    ...input,
    id: uid("ord"),
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };
  orderStore.set(order.id, order);
  return order;
}

export function getOrderById(id: string): StoreOrder | undefined {
  return orderStore.get(id);
}

export function getAllOrders(): StoreOrder[] {
  return Array.from(orderStore.values()).sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function updateOrder(id: string, status: StoreOrder["status"]): StoreOrder | undefined {
  const existing = orderStore.get(id);
  if (!existing) return undefined;
  
  const updated: StoreOrder = {
    ...existing,
    status,
  };
  orderStore.set(id, updated);
  return updated;
}

export function deleteOrder(id: string): boolean {
  return orderStore.delete(id);
}
