"use client";

import { useState } from "react";
import { useFormik } from "formik";
import { z } from "zod";
import { X, Layers, Plus, Loader2, AlertCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { validateWithZod } from "@/lib/zodFormikAdapter";
import type { StoreProduct } from "@/lib/store";
import { CustomSelect } from "@/components/ui/custom-select";

interface AdminCreateVariantModalProps {
  products: StoreProduct[];
  selectedProductId?: string;
  onClose: () => void;
  onSaved: () => void;
}

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
const HEX_COLOR_PATTERN = /^#[A-Fa-f0-9]{6}$/;

// ── Zod Validation Schema ───────────────────────────────────────────────────
const variantSchema = z.object({
  productId: z
    .union([z.string(), z.number()])
    .transform((val) => String(val))
    .refine((val) => val.trim().length > 0, {
      message: "Target product is required",
    }),
  baseSku: z.string().min(2, "Base SKU is required"),
  color: z.string().min(1, "Color name is required"),
  colorHex: z
    .string()
    .trim()
    .regex(HEX_COLOR_PATTERN, "Use a 6-digit hex color such as #22c55e"),
  sizes: z.array(z.string()).min(1, "Please select at least one size"),
  priceDollar: z
    .union([z.string(), z.number()])
    .transform((val) => String(val))
    .refine(
      (val) => val.trim() !== "" && !isNaN(Number(val)) && Number(val) > 0,
      {
        message: "Price must be a valid positive number",
      },
    ),
  comparePriceDollar: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .optional()
    .transform((val) => (val === null || val === undefined ? "" : String(val)))
    .refine((val) => !val || (!isNaN(Number(val)) && Number(val) >= 0), {
      message: "Compare price must be a valid non-negative number",
    }),
  stockQuantity: z
    .union([z.string(), z.number()])
    .transform((val) => String(val))
    .refine(
      (val) => val.trim() !== "" && !isNaN(Number(val)) && Number(val) >= 0,
      {
        message: "Stock quantity must be a non-negative integer",
      },
    ),
  file: z.any().optional(),
  imageUrl: z.string().optional(),
});

type FormValues = z.infer<typeof variantSchema>;

export const AdminCreateVariantModal = ({
  products,
  selectedProductId,
  onClose,
  onSaved,
}: AdminCreateVariantModalProps) => {
  const [error, setError] = useState<string | null>(null);

  const initialProdId =
    selectedProductId || (products.length > 0 ? String(products[0].id) : "");

  const formik = useFormik<FormValues>({
    initialValues: {
      productId: initialProdId,
      baseSku: "",
      color: "Obsidian Black",
      colorHex: "#111827",
      sizes: ["S", "M", "L"],
      priceDollar: "49.99",
      comparePriceDollar: "",
      stockQuantity: "50",
      file: null,
      imageUrl: "",
    },
    validate: validateWithZod(variantSchema),
    onSubmit: async (values) => {
      setError(null);

      const priceCents = Math.round(parseFloat(values.priceDollar) * 100);
      const comparePriceCents = values.comparePriceDollar
        ? Math.round(parseFloat(values.comparePriceDollar) * 100)
        : null;

      try {
        let finalImageUrl = values.imageUrl?.trim() || undefined;

        // If user selected a new file, upload it first to get the URL
        if (values.file) {
          const formData = new FormData();
          formData.append("thumbnail", values.file);
          const uploadRes = await api.post("/upload", formData, {
            headers: { "Content-Type": "multipart/form-data" }
          });
          if (uploadRes.data?.data?.url) {
            finalImageUrl = uploadRes.data.data.url;
          }
        }

        // Post a variant for EVERY selected size in this color
        const variantRequests = values.sizes.map((sz) => {
          const skuForSize = `${values.baseSku.trim()}-${sz}`;
          return api.post("/product-variant", {
            product_id: parseInt(values.productId, 10),
            sku: skuForSize,
            color: values.color.trim(),
            color_hex: values.colorHex.trim() || "#000000",
            size: sz,
            price_cents: priceCents,
            compare_at_price_cents: comparePriceCents,
            stock_quantity: parseInt(values.stockQuantity, 10) || 0,
            image_url: finalImageUrl,
            is_active: true,
          });
        });

        await Promise.all(variantRequests);
        onSaved();
      } catch (err: unknown) {
        const errorObj = err as {
          response?: {
            data?: {
              message?: string;
              errors?: Array<{ message?: string }>;
            };
          };
          message?: string;
        };
        setError(
          errorObj.response?.data?.errors?.[0]?.message ||
            errorObj.response?.data?.message ||
            errorObj.message ||
            "Failed to post product variants.",
        );
      }
    },
  });

  const generateBaseSku = (pId: string, col: string) => {
    const selectedProd = products.find((p) => String(p.id) === String(pId));
    const prefix = selectedProd
      ? selectedProd.name
          .substring(0, 3)
          .toUpperCase()
          .replace(/[^A-Z]/g, "PRD")
      : "PRD";
    const colPrefix = col
      .substring(0, 3)
      .toUpperCase()
      .replace(/[^A-Z]/g, "BLK");
    const randomNum = Math.floor(100 + Math.random() * 900);
    return `${prefix}-${colPrefix}-${randomNum}`;
  };

  const handleAutoSku = () => {
    formik.setFieldValue(
      "baseSku",
      generateBaseSku(formik.values.productId, formik.values.color),
    );
  };

  const toggleSize = (sz: string) => {
    const current = formik.values.sizes;
    if (current.includes(sz)) {
      if (current.length === 1) return;
      formik.setFieldValue(
        "sizes",
        current.filter((s) => s !== sz),
      );
    } else {
      formik.setFieldValue("sizes", [...current, sz]);
    }
  };

  const toggleSelectAllSizes = () => {
    if (formik.values.sizes.length === SIZES.length) {
      formik.setFieldValue("sizes", ["M"]);
    } else {
      formik.setFieldValue("sizes", [...SIZES]);
    }
  };

  const productOptions = products.map((p) => ({
    value: String(p.id),
    label: (
      <div className="flex items-center gap-2.5">
        {p.thumbnail_url || p.images?.[0]?.url ? (
          <img
            src={p.thumbnail_url || p.images?.[0]?.url}
            alt={p.title || p.name}
            className="w-6 h-6 object-cover rounded-none border border-border/50 shrink-0"
          />
        ) : (
          <div className="w-6 h-6 shrink-0 bg-secondary border border-border/50 flex items-center justify-center">
            <span className="text-[8px] text-muted-foreground uppercase tracking-tighter">N/A</span>
          </div>
        )}
        <div className="flex flex-col truncate leading-tight">
          <span className="font-bold truncate">{p.title || p.name}</span>
          <span className="text-[9px] text-muted-foreground tracking-wider uppercase font-mono mt-0.5">
            #{p.id} — ${p.price?.toFixed(2)}
          </span>
        </div>
      </div>
    ),
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 select-none font-sans antialiased">
      {/* Square Architectural Modal Container */}
      <div className="bg-card text-card-foreground border border-border/80 rounded-none w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 px-6 border-b border-border/80 flex items-center justify-between bg-secondary/30">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-none bg-secondary border border-border/80 flex items-center justify-center text-foreground">
              <Layers className="h-3.5 w-3.5" />
            </div>
            <h2 className="font-serif font-extrabold text-sm uppercase tracking-wider text-foreground">
              POST PRODUCT VARIANT FORM
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-none text-muted-foreground hover:text-foreground hover:bg-secondary transition cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={formik.handleSubmit}
          className="p-6 space-y-4 overflow-y-auto flex-1 text-xs"
        >
          {error && (
            <div className="p-3.5 rounded-none bg-rose-50 border border-rose-300 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 flex items-center gap-2.5 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Target Product Custom Square Dropdown */}
          <div>
            <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
              TARGET PRODUCT *
            </label>
            <CustomSelect
              options={productOptions}
              value={formik.values.productId}
              onChange={(val) => formik.setFieldValue("productId", val)}
              placeholder="SELECT PRODUCT..."
              triggerClassName="h-10 rounded-none font-mono font-bold"
            />
          </div>

          {/* Base SKU & Auto Generate */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold uppercase tracking-wider text-[11px] text-foreground">
                BASE VARIANT SKU *
              </label>
              <button
                type="button"
                onClick={handleAutoSku}
                className="text-[10px] text-muted-foreground hover:text-foreground font-mono uppercase tracking-wider underline cursor-pointer"
              >
                AUTO-GENERATE SKU
              </button>
            </div>
            <input
              id="baseSku"
              name="baseSku"
              type="text"
              value={formik.values.baseSku}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="e.g. TSH-BLK-101"
              className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground font-mono text-xs focus:outline-none focus:border-foreground"
            />
            {formik.touched.baseSku && formik.errors.baseSku && (
              <p className="text-[11px] text-rose-500 mt-1 font-medium">
                {formik.errors.baseSku}
              </p>
            )}
            <p className="text-[10px] text-muted-foreground font-mono mt-1 uppercase">
              FINAL SKU PER SIZE:{" "}
              <span className="text-foreground">
                {formik.values.baseSku
                  ? `${formik.values.baseSku}-[SIZE]`
                  : "[BASE_SKU]-[SIZE]"}
              </span>
            </p>
          </div>

          {/* Color & Color Hex */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                COLOR NAME *
              </label>
              <input
                id="color"
                name="color"
                type="text"
                value={formik.values.color}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. Obsidian Black"
                className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground font-medium focus:outline-none focus:border-foreground"
              />
              {formik.touched.color && formik.errors.color && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">
                  {formik.errors.color}
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                SWATCH HEX
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={formik.values.colorHex}
                  onChange={(e) =>
                    formik.setFieldValue("colorHex", e.target.value)
                  }
                  className="h-9 w-10 rounded-none border border-border/80 bg-transparent p-0 cursor-pointer"
                />
                <input
                  id="colorHex"
                  name="colorHex"
                  type="text"
                  value={formik.values.colorHex}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="#111827"
                  className="w-full bg-background border border-border/80 rounded-none px-3 py-2 text-foreground font-mono text-xs focus:outline-none focus:border-foreground"
                />
              </div>
              {formik.touched.colorHex && formik.errors.colorHex && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">
                  {formik.errors.colorHex}
                </p>
              )}
            </div>
          </div>

          {/* Multi-Size Selection Square Pills */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-semibold uppercase tracking-wider text-[11px] text-foreground">
                SELECT SIZES ({formik.values.sizes.length} SELECTED) *
              </label>
              <button
                type="button"
                onClick={toggleSelectAllSizes}
                className="text-[10px] text-muted-foreground hover:text-foreground font-mono uppercase tracking-wider underline cursor-pointer"
              >
                {formik.values.sizes.length === SIZES.length
                  ? "DESELECT ALL"
                  : "SELECT ALL"}
              </button>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {SIZES.map((sz) => {
                const isSelected = formik.values.sizes.includes(sz);
                return (
                  <button
                    type="button"
                    key={sz}
                    onClick={() => toggleSize(sz)}
                    className={`flex-1 py-2 px-2 rounded-none text-xs font-mono font-bold transition border flex items-center justify-center gap-1 cursor-pointer ${
                      isSelected
                        ? "bg-foreground text-background border-foreground shadow-2xs"
                        : "bg-background text-muted-foreground border-border/80 hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 shrink-0" />}
                    <span>{sz}</span>
                  </button>
                );
              })}
            </div>
            {formik.touched.sizes && formik.errors.sizes && (
              <p className="text-[11px] text-rose-500 mt-1 font-medium">
                {formik.errors.sizes as string}
              </p>
            )}
          </div>

          {/* Price & Compare At Price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                PRICE PER VARIANT ($) *
              </label>
              <input
                id="priceDollar"
                name="priceDollar"
                type="number"
                step="0.01"
                value={formik.values.priceDollar}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="49.99"
                className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground font-mono font-bold focus:outline-none focus:border-foreground"
              />
              {formik.touched.priceDollar && formik.errors.priceDollar && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">
                  {formik.errors.priceDollar}
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                COMPARE PRICE ($)
              </label>
              <input
                id="comparePriceDollar"
                name="comparePriceDollar"
                type="number"
                step="0.01"
                value={formik.values.comparePriceDollar}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="69.99"
                className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground font-mono focus:outline-none focus:border-foreground"
              />
            </div>
          </div>

          {/* Stock & Image URL */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                STOCK QTY PER SIZE *
              </label>
              <input
                id="stockQuantity"
                name="stockQuantity"
                type="number"
                value={formik.values.stockQuantity}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="50"
                className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground font-mono focus:outline-none focus:border-foreground"
              />
              {formik.touched.stockQuantity && formik.errors.stockQuantity && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">
                  {formik.errors.stockQuantity}
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                VARIANT IMAGE
              </label>
              <div className="flex flex-col gap-2">
                {formik.values.imageUrl && !formik.values.file && (
                  <img src={formik.values.imageUrl} alt="Preview" className="h-20 w-20 object-cover border border-border/80 rounded-none bg-secondary/50" />
                )}
                <input
                  id="file"
                  name="file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    if (file) {
                      formik.setFieldValue("file", file);
                      formik.setFieldValue("imageUrl", URL.createObjectURL(file));
                    }
                  }}
                  className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-foreground file:mr-4 file:py-1 file:px-3 file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-secondary-foreground hover:file:bg-secondary/80 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-border/80 flex items-center justify-between gap-2">
            <span className="text-[10px] text-muted-foreground font-mono uppercase">
              CREATES{" "}
              <strong className="text-foreground">
                {formik.values.sizes.length}
              </strong>{" "}
              VARIANTS FOR COLOR{" "}
              <strong className="text-foreground">
                {formik.values.color.toUpperCase()}
              </strong>
            </span>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-9 rounded-none text-xs font-semibold px-4 cursor-pointer border-border/80"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={formik.isSubmitting}
                className="h-9 rounded-none text-xs font-bold uppercase tracking-wider px-5 cursor-pointer bg-foreground text-background hover:opacity-90 shadow-2xs"
              >
                {formik.isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />{" "}
                    Posting {formik.values.sizes.length} Variants...
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5 mr-1" /> Post{" "}
                    {formik.values.sizes.length} Size Variants
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
