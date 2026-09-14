/**
 * lib/validations.ts
 *
 * Zod validation schemas for forms and API payloads:
 * - registerSchema
 * - loginSchema
 * - createProductSchema
 * - checkoutSchema
 */

import { z } from "zod";

// ---------------------------------------------------------------------------
// Register Schema
// ---------------------------------------------------------------------------
export const registerSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  password_hash: z.string().min(6, "Password must be at least 6 characters"),
  phone_number: z.string().optional(),
});

export type RegisterSchemaType = z.infer<typeof registerSchema>;

// ---------------------------------------------------------------------------
// Login Schema
// ---------------------------------------------------------------------------
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password_hash: z.string().min(1, "Password is required"),
});

export type LoginSchemaType = z.infer<typeof loginSchema>;

// ---------------------------------------------------------------------------
// Create Product Schema
// ---------------------------------------------------------------------------
export const createProductSchema = z.object({
  title: z.string().min(1, "Product title is required"),
  slug: z.string().min(1, "Slug is required"),
  description: z.string().optional(),
  category_id: z.number().default(1),
  brand_id: z.number().default(1),
  collection_id: z.number().default(1),
  created_by: z.number().default(1),
  material: z.string().optional(),
  fit: z.string().optional(),
  fabric_weight: z.string().optional(),
  care_instruction: z.string().optional(),
  shipping_info: z.string().optional(),
  return_policy: z.string().optional(),
  minimum_order_quantity: z.number().default(1),
  thumbnail_url: z.string().url("Must be a valid URL").or(z.literal("")).optional(),
  status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]).default("ACTIVE"),
  is_featured: z.boolean().default(false),
});

export type CreateProductSchemaType = z.infer<typeof createProductSchema>;

// ---------------------------------------------------------------------------
// Checkout Schema
// ---------------------------------------------------------------------------
export const checkoutSchema = z.object({
  email: z.string().email("Invalid email address"),
  phone: z.string().min(6, "Phone number is required"),
  shipping_first_name: z.string().min(1, "First name is required"),
  shipping_last_name: z.string().min(1, "Last name is required"),
  shipping_address: z.string().min(1, "Address is required"),
  shipping_city: z.string().min(1, "City is required"),
  shipping_zip_code: z.string().optional(),
  shipping_country: z.string().refine((val) => ["KH", "Cambodia"].includes(val), {
    message: "Shipping is only available to Cambodia (KH)",
  }),
});

export type CheckoutSchemaType = z.infer<typeof checkoutSchema>;
