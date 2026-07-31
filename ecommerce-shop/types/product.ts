export type Product = {
  id: string;
  name: string;
  slug: string;

  price: number;
  compareAtPrice?: number;

  description?: string;

  images: string[];

  category?: string;
  brand?: string;

  inStock?: boolean;
  featured?: boolean;

  rating?: number;
  reviewsCount?: number;

  createdAt?: string;
  updatedAt?: string;
};
