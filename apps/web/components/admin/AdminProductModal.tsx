"use client";

import { useState, useEffect, useMemo } from "react";
import { useFormik } from "formik";
import { z } from "zod";
import { X, Package, Loader2, AlertCircle } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useCategoryTree } from "@/hooks/useCategories";
import { validateWithZod } from "@/lib/zodFormikAdapter";
import type { StoreProduct } from "@/lib/store";
import { CustomSelect } from "@/components/ui/custom-select";

interface AdminProductModalProps {
  initial?: StoreProduct | null;
  onClose: () => void;
  onSaved: () => void;
}

type NamedEntity = {
  id: number;
  name?: string;
  brand_name?: string;
};

type CollectionEntity = {
  id: number;
  name: string;
};

// ── Zod Validation Schema ───────────────────────────────────────────────────
const productSchema = z.object({
  name: z.string().min(2, "Product title must be at least 2 characters"),
  slug: z.string().min(2, "URL slug is required"),
  category_id: z
    .union([z.string(), z.number()])
    .transform((val) => (val ? Number(val) : ""))
    .refine((val) => typeof val === "number" && val > 0, {
      message: "Please select a Category created in DB",
    }),
  brand_id: z
    .union([z.string(), z.number()])
    .transform((val) => (val ? Number(val) : ""))
    .refine((val) => typeof val === "number" && val > 0, {
      message: "Please select a Brand created in DB",
    }),
  collection_id: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .optional()
    .transform((val) => (val ? Number(val) : "")),
  price: z
    .union([z.string(), z.number()])
    .transform((val) => String(val))
    .refine(
      (val) => val.trim() !== "" && !isNaN(Number(val)) && Number(val) > 0,
      {
        message: "Price must be a valid positive number",
      },
    ),
  compareAt: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .optional()
    .transform((val) => (val === null || val === undefined ? "" : String(val)))
    .refine((val) => !val || (!isNaN(Number(val)) && Number(val) >= 0), {
      message: "Compare price must be a valid non-negative number",
    }),
  badge: z.string().optional(),
  main_category: z.enum(["men", "women"], {
    message: "Select Men or Women",
  }),
  image: z.string().optional(),
  file: z.any().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof productSchema>;

const BADGE_OPTIONS = ["", "New", "Bestseller", "Limited", "Sale"];

const MAIN_CATEGORY_OPTIONS = [
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
];

export const AdminProductModal = ({
  initial,
  onClose,
  onSaved,
}: AdminProductModalProps) => {
  const queryClient = useQueryClient();
  const isEdit = !!initial;
  const [error, setError] = useState<string | null>(null);
  const [showNewBrandInput, setShowNewBrandInput] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [creatingBrand, setCreatingBrand] = useState(false);

  const handleQuickCreateBrand = async () => {
    if (!newBrandName.trim()) return;
    setCreatingBrand(true);
    try {
      const res = await api.post<{ data?: { id?: number } }>("/brand", {
        brand_name: newBrandName.trim(),
      });
      const createdId = res.data?.data?.id;
      await queryClient.invalidateQueries({ queryKey: ["admin-brands"] });
      if (createdId) {
        formik.setFieldValue("brand_id", createdId);
      }
      setNewBrandName("");
      setShowNewBrandInput(false);
    } catch (err: unknown) {
      console.error("Failed to create brand:", err);
    } finally {
      setCreatingBrand(false);
    }
  };

  const { data: categoryTree, isLoading: loadingCategories } =
    useCategoryTree();

  // Fetch collections created in Admin Dashboard
  const { data: collectionsList, isLoading: loadingCollections } = useQuery({
    queryKey: ["admin-collections"],
    queryFn: async () => {
      const res = await api.get<{
        success: boolean;
        data: CollectionEntity[];
      }>("/collection");
      return Array.isArray(res.data?.data) ? res.data.data : [];
    },
  });

  // Fetch existing brands created in Admin Dashboard
  const { data: brandsList, isLoading: loadingBrands } = useQuery({
    queryKey: ["admin-brands"],
    queryFn: async () => {
      try {
        const [brandRes, collabRes] = await Promise.allSettled([
          api.get<{ success: boolean; data: NamedEntity[] }>("/brand"),
          api.get<{ success: boolean; data: NamedEntity[] }>("/collab-brands"),
        ]);
        const brands1 =
          brandRes.status === "fulfilled" &&
          Array.isArray(brandRes.value.data?.data)
            ? brandRes.value.data.data
            : [];
        const brands2 =
          collabRes.status === "fulfilled" &&
          Array.isArray(collabRes.value.data?.data)
            ? collabRes.value.data.data
            : [];

        const combined = [
          ...brands1.map((b) => ({
            id: Number(b.id),
            name: b.brand_name || b.name,
          })),
          ...brands2.map((b) => ({
            id: Number(b.id),
            name: b.name || b.brand_name,
          })),
        ];

        const unique = Array.from(
          new Map(combined.map((b) => [b.id, b])).values(),
        );
        return unique;
      } catch {
        return [];
      }
    },
  });

  const formik = useFormik<FormValues>({
    initialValues: {
      name: initial?.name ?? "",
      slug: initial?.slug ?? "",
      category_id: initial?.categoryId ?? "",
      brand_id: initial?.brandId ?? "",
      collection_id: initial?.collectionId ?? "",
      price: initial ? String(initial.price) : "",
      compareAt: initial?.compareAt ? String(initial.compareAt) : "",
      image: initial?.image ?? "",
      file: null,
      badge: initial?.badge ?? "",
      main_category: initial?.mainCategory ?? "men",
      description: initial?.description ?? "",
    },
    validate: validateWithZod(productSchema),
    onSubmit: async (values) => {
      setError(null);
      try {
        const catId = Number(values.category_id);
        const brandId = Number(values.brand_id);
        const collId = values.collection_id
          ? Number(values.collection_id)
          : null;

        if (!catId || catId <= 0) {
          setError("Please select a valid Category created in the database.");
          return;
        }
        if (!brandId || brandId <= 0) {
          setError("Please select a valid Brand created in the database.");
          return;
        }

        const priceNum = Number(values.price) || 0;
        const compareAtNum =
          values.compareAt && Number(values.compareAt) > priceNum
            ? Number(values.compareAt)
            : null;
        const priceCents = Math.round(priceNum * 100);
        const compareAtCents = compareAtNum
          ? Math.round(compareAtNum * 100)
          : null;

        const formData = new FormData();
        formData.append("title", values.name.trim());
        if (!isEdit) formData.append("slug", values.slug.trim());
        formData.append("price", priceNum.toString());
        if (compareAtNum) formData.append("compare_at", compareAtNum.toString());
        formData.append("price_cents", priceCents.toString());
        if (compareAtCents) formData.append("compare_at_price_cents", compareAtCents.toString());
        formData.append("description", values.description?.trim() || "High quality apparel crafted with premium materials.");
        formData.append("category_id", catId.toString());
        if (values.main_category) formData.append("main_category", values.main_category.trim());
        formData.append("brand_id", brandId.toString());
        if (collId) formData.append("collection_id", collId.toString());
        
        if (!isEdit) {
          formData.append("created_by", "1");
          formData.append("status", "ACTIVE");
          formData.append("is_featured", String(values.badge === "New" || values.badge === "Bestseller"));
        }

        if (values.file) {
          formData.append("thumbnail", values.file);
        } else {
          formData.append("thumbnail_url", values.image?.trim() || "");
        }

        if (!isEdit) {
          await api.post("/product", formData, {
            headers: { "Content-Type": "multipart/form-data" }
          });
        } else if (initial?.id) {
          await api.patch(`/product/${initial.id}`, formData, {
            headers: { "Content-Type": "multipart/form-data" }
          });
        }

        onSaved();
      } catch (err: unknown) {
        const errorObj = err as {
          response?: { data?: { message?: string } };
          message?: string;
        };
        setError(
          errorObj.response?.data?.message ||
            errorObj.message ||
            "Failed to save product.",
        );
      }
    },
  });

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    formik.setFieldValue("name", val);
    if (!isEdit) {
      const generatedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      formik.setFieldValue("slug", generatedSlug);
    }
  };

  const selectedRoot = categoryTree?.find(
    (category) => category.slug === formik.values.main_category,
  );

  // Child options are always scoped to the selected Men/Women root.
  const categoryOptions = useMemo(() => {
    if (loadingCategories) {
      return [{ value: "", label: "Loading categories..." }];
    }
    if (!selectedRoot?.children?.length) {
      return [{ value: "", label: "No child categories configured" }];
    }
    return selectedRoot.children.map((c) => ({
      value: Number(c.id),
      label: c.name,
    }));
  }, [selectedRoot, loadingCategories]);

  // Dynamically map brands fetched from the database
  const brandOptions = useMemo(() => {
    if (loadingBrands) {
      return [{ value: "", label: "Loading brands..." }];
    }
    if (!brandsList || brandsList.length === 0) {
      return [{ value: "", label: "No brands in DB (Create in Brands tab)" }];
    }
    return brandsList.map((b) => ({
      value: Number(b.id),
      label: b.name || `Brand #${b.id}`,
    }));
  }, [brandsList, loadingBrands]);

  // Dynamically map collections fetched from the database
  const collectionOptions = useMemo(() => {
    if (loadingCollections) {
      return [{ value: "", label: "Loading collections..." }];
    }
    if (!collectionsList || collectionsList.length === 0) {
      return [
        {
          value: "",
          label: "No collections in DB (Create in Collections tab)",
        },
      ];
    }
    return collectionsList.map((c) => ({
      value: Number(c.id),
      label: c.name || `Collection #${c.id}`,
    }));
  }, [collectionsList, loadingCollections]);

  // Keep edit values intact; a parent switch explicitly clears the child.
  const selectedBrandId = formik.values.brand_id;
  const setFieldValue = formik.setFieldValue;

  useEffect(() => {
    if (brandsList && brandsList.length > 0 && !selectedBrandId) {
      setFieldValue("brand_id", Number(brandsList[0].id));
    }
  }, [brandsList, selectedBrandId, setFieldValue]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 select-none">
      {/* Square Architectural Container */}
      <div className="bg-card text-card-foreground border border-border/80 rounded-none w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 px-6 border-b border-border/80 flex items-center justify-between bg-secondary/30">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-none bg-secondary border border-border/80 flex items-center justify-center text-foreground">
              <Package className="h-3.5 w-3.5" />
            </div>
            <h2 className="font-serif font-extrabold text-sm uppercase tracking-wider text-foreground">
              {isEdit ? "EDIT PRODUCT FORM" : "POST PRODUCT FORM"}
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

          {/* Product Title & Slug */}
          <div className="space-y-3">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                PRODUCT TITLE *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formik.values.name}
                onChange={handleTitleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. Heavyweight Cotton Tee"
                className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2.5 text-foreground font-medium focus:outline-none focus:border-foreground"
              />
              {formik.touched.name && formik.errors.name && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">
                  {formik.errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                URL SLUG *
              </label>
              <input
                id="slug"
                name="slug"
                type="text"
                value={formik.values.slug}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="heavyweight-cotton-tee"
                className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2.5 text-foreground font-medium focus:outline-none focus:border-foreground"
              />
              {formik.touched.slug && formik.errors.slug && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">
                  {formik.errors.slug}
                </p>
              )}
            </div>

            {/* Category & Subcategory Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                  MAIN CATEGORY
                </label>
                <CustomSelect
                  options={MAIN_CATEGORY_OPTIONS}
                  value={formik.values.main_category || ""}
                  onChange={(val) => {
                    formik.setFieldValue("main_category", val);
                    formik.setFieldValue("category_id", "");
                  }}
                  size="sm"
                  triggerClassName="h-9 rounded-none"
                />
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                  CHILD CATEGORY *
                </label>
                <CustomSelect
                  options={categoryOptions}
                  value={formik.values.category_id}
                  onChange={(val) => {
                    formik.setFieldValue("category_id", val);
                  }}
                  size="sm"
                  triggerClassName="h-9 rounded-none"
                />
              </div>
            </div>

            {/* Brand & Collection Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground">
                    SELECT BRAND *
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowNewBrandInput((prev) => !prev)}
                    className="text-[10px] font-bold text-primary hover:underline cursor-pointer flex items-center gap-1"
                  >
                    {showNewBrandInput ? "Cancel" : "+ Add Brand"}
                  </button>
                </div>

                {showNewBrandInput ||
                (!loadingBrands && (!brandsList || brandsList.length === 0)) ? (
                  <div className="space-y-2 p-2.5 border border-dashed border-border/80 bg-secondary/20 rounded-none">
                    {!loadingBrands &&
                      (!brandsList || brandsList.length === 0) && (
                        <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                          ℹ️ No brand exists in database yet. Type a brand name
                          below to create it instantly:
                        </p>
                      )}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. Sahmlot / Nike"
                        value={newBrandName}
                        onChange={(e) => setNewBrandName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleQuickCreateBrand();
                          }
                        }}
                        className="flex-1 bg-background border border-border/80 rounded-none px-2.5 py-1 text-xs text-foreground font-medium focus:outline-none focus:border-foreground"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleQuickCreateBrand}
                        disabled={creatingBrand || !newBrandName.trim()}
                        className="h-8 rounded-none text-xs px-3"
                      >
                        {creatingBrand ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "Create"
                        )}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <CustomSelect
                    options={brandOptions}
                    value={formik.values.brand_id}
                    onChange={(val) => formik.setFieldValue("brand_id", val)}
                    size="sm"
                    triggerClassName="h-9 rounded-none"
                  />
                )}
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                  SELECT COLLECTION
                </label>
                <CustomSelect
                  options={collectionOptions}
                  value={formik.values.collection_id}
                  onChange={(val) => formik.setFieldValue("collection_id", val)}
                  size="sm"
                  triggerClassName="h-9 rounded-none"
                />
                {!loadingCollections &&
                  (!collectionsList || collectionsList.length === 0) && (
                    <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1 font-medium">
                      ⚠️ No collections created in DB yet. Go to Collections tab
                      to create one.
                    </p>
                  )}
              </div>
            </div>
          </div>

          {/* Price & Compare At Price */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                PRICE ($) *
              </label>
              <input
                id="price"
                name="price"
                type="number"
                step="0.01"
                value={formik.values.price}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="49.99"
                className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground font-mono font-bold focus:outline-none focus:border-foreground"
              />
              {formik.touched.price && formik.errors.price && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">
                  {formik.errors.price}
                </p>
              )}
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                COMPARE PRICE ($)
              </label>
              <input
                id="compareAt"
                name="compareAt"
                type="number"
                step="0.01"
                value={formik.values.compareAt}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="69.99"
                className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground font-mono focus:outline-none focus:border-foreground"
              />
              {formik.touched.compareAt && formik.errors.compareAt && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">
                  {formik.errors.compareAt}
                </p>
              )}
            </div>
          </div>

          {/* Square Badge & Image URL */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                BADGE
              </label>
              <CustomSelect
                options={BADGE_OPTIONS.map((b) => ({
                  value: b,
                  label: b || "Standard",
                }))}
                value={formik.values.badge || ""}
                onChange={(val) => formik.setFieldValue("badge", val)}
                size="sm"
                direction="up"
                triggerClassName="h-9 rounded-none"
              />
            </div>

            <div>
              <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                PRODUCT IMAGE
              </label>
              <div className="flex flex-col gap-2">
                {formik.values.image && !formik.values.file && (
                  <img src={formik.values.image} alt="Preview" className="h-20 w-20 object-cover border border-border/80 rounded-none bg-secondary/50" />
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
                      formik.setFieldValue("image", URL.createObjectURL(file));
                    }
                  }}
                  className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-foreground file:mr-4 file:py-1 file:px-3 file:border-0 file:text-xs file:font-semibold file:bg-secondary file:text-secondary-foreground hover:file:bg-secondary/80 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
              DESCRIPTION
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Enter product description..."
              className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground focus:outline-none focus:border-foreground resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-border/80 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9 rounded-none border-border/80 bg-background text-foreground text-xs font-semibold px-4 cursor-pointer"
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
                  Saving...
                </>
              ) : isEdit ? (
                "Update Product"
              ) : (
                "Post Product"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
