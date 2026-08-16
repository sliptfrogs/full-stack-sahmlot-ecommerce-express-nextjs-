// UI-facing types. Product and order persistence lives exclusively in the API.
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
  subcategory?: string;
  categoryId?: number;
  brandId?: number;
  collectionId?: number;
  mainCategory?: "men" | "women";
  colors: { name: string; hex: string }[];
  sizes: string[];
  description: string;
  details: string[];
  badge?: "New" | "Bestseller" | "Limited" | "Sale";
  variants?: StoreProductVariant[];
  createdAt: string;
  updatedAt: string;
};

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
  status:
    "pending" | "paid" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt: string;
};
