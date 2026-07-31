"use client";

import { useState, useEffect, useMemo } from "react";
import { useFormik } from "formik";
import { z } from "zod";
import { X, Package, Loader2, AlertCircle } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useNavMenus } from "@/hooks/useNavMenus";
import { validateWithZod } from "@/lib/zodFormikAdapter";
import type { StoreProduct } from "@/lib/store";
import { CustomSelect } from "@/components/ui/custom-select";

interface AdminProductModalProps {
  initial?: StoreProduct | null;
  onClose: () => void;
  onSaved: () => void;
}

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
  mainCategoryNavKey: z.string().optional(),
  subcategory: z.string().optional(),
  image: z.string().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof productSchema>;

const BADGE_OPTIONS = ["", "New", "Bestseller", "Limited", "Sale"];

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
    } catch (err: any) {
      console.error("Failed to create brand:", err);
    } finally {
      setCreatingBrand(false);
    }
  };

  // Fetch categories created in Admin Dashboard
  const { data: categories, isLoading: loadingCategories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const res = await api.get<{ success: boolean; data: any }>("/category");
      return Array.isArray(res.data?.data) ? res.data.data : [];
    },
  });

  // Fetch collections created in Admin Dashboard
  const { data: collectionsList, isLoading: loadingCollections } = useQuery({
    queryKey: ["admin-collections"],
    queryFn: async () => {
      const res = await api.get<{ success: boolean; data: any }>("/collection");
      return Array.isArray(res.data?.data) ? res.data.data : [];
    },
  });

  // Fetch existing brands created in Admin Dashboard
  const { data: brandsList, isLoading: loadingBrands } = useQuery({
    queryKey: ["admin-brands"],
    queryFn: async () => {
      try {
        const [brandRes, collabRes] = await Promise.allSettled([
          api.get<{ success: boolean; data: any }>("/brand"),
          api.get<{ success: boolean; data: any }>("/collab-brands"),
        ]);
        const brands1 =
          brandRes.status === "fulfilled" && Array.isArray(brandRes.value.data?.data)
            ? brandRes.value.data.data
            : [];
        const brands2 =
          collabRes.status === "fulfilled" && Array.isArray(collabRes.value.data?.data)
            ? collabRes.value.data.data
            : [];

        const combined = [
          ...brands1.map((b: any) => ({
            id: Number(b.id),
            name: b.brand_name || b.name,
          })),
          ...brands2.map((b: any) => ({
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
      mainCategoryNavKey: (initial as any)?.mainCategoryNavKey ?? "clothing",
      category_id:
        (initial as any)?.category_id ?? (initial as any)?.categoryId ?? "",
      brand_id: (initial as any)?.brand_id ?? (initial as any)?.brandId ?? "",
      collection_id:
        (initial as any)?.collection_id ?? (initial as any)?.collectionId ?? "",
      price: initial ? String(initial.price) : "",
      compareAt: initial?.compareAt ? String(initial.compareAt) : "",
      image: initial?.image ?? "",
      badge: initial?.badge ?? "",
      subcategory: (initial as any)?.subcategory ?? "",
      description: initial?.description ?? "",
    },
    validate: validateWithZod(productSchema),
    onSubmit: async (values) => {
      setError(null);
      try {
        const catId = Number(values.category_id);
        const brandId = Number(values.brand_id);
        const collId = values.collection_id ? Number(values.collection_id) : null;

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

        if (!isEdit) {
          // Create Product API call with base price & compare_at
          const apiPayload = {
            title: values.name.trim(),
            slug: values.slug.trim(),
            price: priceNum,
            compare_at: compareAtNum,
            price_cents: priceCents,
            compare_at_price_cents: compareAtCents,
            description:
              values.description?.trim() ||
              "High quality apparel crafted with premium materials.",
            category_id: catId,
            subcategory: values.subcategory?.trim() || null,
            brand_id: brandId,
            collection_id: collId,
            created_by: 1,
            material: "100% Organic Cotton",
            fit: "Regular Fit",
            fabric_weight: "240 GSM",
            care_instruction: "Machine wash cold with like colors.",
            shipping_info:
              "Standard express delivery within 3-5 business days.",
            return_policy: "14-day hassle-free returns.",
            minimum_order_quantity: 1,
            thumbnail_url: values.image?.trim() || "",
            status: "ACTIVE" as const,
            is_featured:
              values.badge === "New" || values.badge === "Bestseller",
          };

          await api.post("/product", apiPayload);
        } else if (initial?.id) {
          // Update Product API call with base price & compare_at
          await api.patch(`/product/${initial.id}`, {
            title: values.name.trim(),
            description: values.description?.trim() || "",
            price: priceNum,
            compare_at: compareAtNum,
            price_cents: priceCents,
            compare_at_price_cents: compareAtCents,
            thumbnail_url: values.image?.trim() || "",
            category_id: catId,
            subcategory: values.subcategory?.trim() || null,
            brand_id: brandId,
            collection_id: collId,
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

  // Fetch dynamic Navigation Menus created in database
  const { data: navMenus, isLoading: loadingNavMenus } = useNavMenus();

  // Dynamically map categories fetched from the database
  const categoryOptions = useMemo(() => {
    if (loadingCategories) {
      return [{ value: "", label: "Loading categories..." }];
    }
    if (!categories || categories.length === 0) {
      return [{ value: "", label: "No categories in DB (Create in Categories tab)" }];
    }
    return categories.map((c: any) => ({
      value: Number(c.id),
      label: c.name || c.category_name || `Category #${c.id}`,
    }));
  }, [categories, loadingCategories]);

  // Main Category dropdown options derived from Navigation Menus in DB
  const mainCategoryNavOptions = useMemo(() => {
    if (loadingNavMenus) {
      return [{ value: "", label: "Loading navigation menus..." }];
    }
    if (!navMenus || navMenus.length === 0) {
      return categoryOptions;
    }
    return navMenus.map((menu: any) => ({
      value: String(menu.slug || menu.id || menu.label).toLowerCase(),
      label: menu.label,
    }));
  }, [navMenus, loadingNavMenus, categoryOptions]);

  // Currently selected Navigation Menu object
  const selectedNavMenu = useMemo(() => {
    if (!navMenus || navMenus.length === 0) return null;
    const currentVal = String(formik.values.mainCategoryNavKey || "").toLowerCase();
    return (
      navMenus.find(
        (m: any) =>
          String(m.slug || "").toLowerCase() === currentVal ||
          String(m.id || "").toLowerCase() === currentVal ||
          String(m.label || "").toLowerCase() === currentVal,
      ) || navMenus[0]
    );
  }, [navMenus, formik.values.mainCategoryNavKey]);

  // Subcategory options derived dynamically from sub-links of the selected Navigation Menu
  const subcategoryNavOptions = useMemo(() => {
    if (!selectedNavMenu || !selectedNavMenu.columns || selectedNavMenu.columns.length === 0) {
      return [{ value: "", label: "General (No subcategory)" }];
    }

    const options: { value: string; label: string }[] = [];

    selectedNavMenu.columns.forEach((col: any) => {
      const heading = col.heading || "";
      if (Array.isArray(col.links)) {
        col.links.forEach((lnk: any) => {
          if (!lnk.label) return;
          let val = lnk.label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          if (lnk.to) {
            const parts = lnk.to.split("/").filter(Boolean);
            if (parts.length > 0) {
              val = parts[parts.length - 1];
            }
          }
          const displayLabel = heading ? `${lnk.label} (${heading})` : lnk.label;
          options.push({ value: val, label: displayLabel });
        });
      }
    });

    if (options.length === 0) {
      return [{ value: "", label: "General (No subcategory)" }];
    }

    return Array.from(new Map(options.map((o) => [o.value, o])).values());
  }, [selectedNavMenu]);

  // Dynamically map brands fetched from the database
  const brandOptions = useMemo(() => {
    if (loadingBrands) {
      return [{ value: "", label: "Loading brands..." }];
    }
    if (!brandsList || brandsList.length === 0) {
      return [{ value: "", label: "No brands in DB (Create in Brands tab)" }];
    }
    return brandsList.map((b: any) => ({
      value: Number(b.id),
      label: b.name || b.brand_name || `Brand #${b.id}`,
    }));
  }, [brandsList, loadingBrands]);

  // Dynamically map collections fetched from the database
  const collectionOptions = useMemo(() => {
    if (loadingCollections) {
      return [{ value: "", label: "Loading collections..." }];
    }
    if (!collectionsList || collectionsList.length === 0) {
      return [{ value: "", label: "No collections in DB (Create in Collections tab)" }];
    }
    return collectionsList.map((c: any) => ({
      value: Number(c.id),
      label: c.name || `Collection #${c.id}`,
    }));
  }, [collectionsList, loadingCollections]);

  // Auto-sync category_id and subcategory when Navigation Menu or DB categories update
  useEffect(() => {
    if (categories && categories.length > 0) {
      let matchedCat = null;
      if (selectedNavMenu) {
        const menuLabel = selectedNavMenu.label.toLowerCase();
        matchedCat = categories.find(
          (c: any) =>
            c.name?.toLowerCase() === menuLabel ||
            c.main_category?.toLowerCase() === menuLabel ||
            c.name?.toLowerCase().includes(menuLabel)
        );
      }
      const targetId = matchedCat ? Number(matchedCat.id) : Number(categories[0].id);
      formik.setFieldValue("category_id", targetId);
    }

    if (subcategoryNavOptions.length > 0) {
      const validSubValues = subcategoryNavOptions.map((s) => s.value);
      const currentSub = formik.values.subcategory || "";
      if (!validSubValues.includes(currentSub)) {
        formik.setFieldValue("subcategory", subcategoryNavOptions[0]?.value || "");
      }
    }
  }, [selectedNavMenu, categories, subcategoryNavOptions]);

  // Sync brand_id, collection_id with first valid DB entries
  useEffect(() => {
    if (brandsList && brandsList.length > 0) {
      const validIds = brandsList.map((b: any) => Number(b.id));
      const currentVal = Number(formik.values.brand_id);
      if (!validIds.includes(currentVal)) {
        formik.setFieldValue("brand_id", validIds[0]);
      }
    }
    if (collectionsList && collectionsList.length > 0) {
      const validIds = collectionsList.map((c: any) => Number(c.id));
      const currentVal = Number(formik.values.collection_id);
      if (!validIds.includes(currentVal)) {
        formik.setFieldValue("collection_id", validIds[0]);
      }
    }
  }, [brandsList, collectionsList]);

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

          {/* Product Title & Category */}
          <div className="space-y-3">
            <div className="border-b py-3">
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
              </div>
            </div>

            {/* Category & Subcategory Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                  MAIN CATEGORY *
                </label>
                <CustomSelect
                  options={mainCategoryNavOptions}
                  value={formik.values.mainCategoryNavKey || (mainCategoryNavOptions[0]?.value ?? "")}
                  onChange={(val) => {
                    formik.setFieldValue("mainCategoryNavKey", val);
                  }}
                  size="sm"
                  triggerClassName="h-9 rounded-none"
                />
                {!loadingNavMenus && (!navMenus || navMenus.length === 0) && (
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1 font-medium">
                    ⚠️ No navigation menus found in DB. Showing default categories.
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold uppercase tracking-wider text-[11px] text-foreground mb-1">
                  SUBCATEGORY
                </label>
                <CustomSelect
                  options={subcategoryNavOptions}
                  value={formik.values.subcategory ?? (subcategoryNavOptions[0]?.value ?? "")}
                  onChange={(val) => formik.setFieldValue("subcategory", val)}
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

                {showNewBrandInput || (!loadingBrands && (!brandsList || brandsList.length === 0)) ? (
                  <div className="space-y-2 p-2.5 border border-dashed border-border/80 bg-secondary/20 rounded-none">
                    {!loadingBrands && (!brandsList || brandsList.length === 0) && (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                        ℹ️ No brand exists in database yet. Type a brand name below to create it instantly:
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
                        {creatingBrand ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Create"}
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
                {!loadingCollections && (!collectionsList || collectionsList.length === 0) && (
                  <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1 font-medium">
                    ⚠️ No collections created in DB yet. Go to Collections tab to create one.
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
                IMAGE URL
              </label>
              <input
                id="image"
                name="image"
                type="text"
                value={formik.values.image}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="https://images.unsplash..."
                className="w-full bg-background border border-border/80 rounded-none px-3.5 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-foreground"
              />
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
