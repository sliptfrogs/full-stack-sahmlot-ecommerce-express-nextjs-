"use client";

import { useEffect, useState } from "react";
import { useFormik } from "formik";
import { z } from "zod";
import {
  X,
  Award,
  Link as LinkIcon,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  AlertCircle,
  Check,
} from "lucide-react";

import { validateWithZod } from "@/lib/zodFormikAdapter";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";

export interface CollabBrandItem {
  id?: number;
  name: string;
  category?: string;
  logo_url: string;
  website_url?: string;
  is_active?: boolean;
  display_order?: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  brand?: CollabBrandItem | null;
  onSave: (values: CollabBrandItem) => Promise<void>;
}

const PRESET_BRANDS = [
  {
    name: "Nike",
    category: "Sportswear",
    logo: "https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/nike.svg",
    site: "https://nike.com",
  },
  {
    name: "Adidas",
    category: "Athletic Wear",
    logo: "https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/adidas.svg",
    site: "https://adidas.com",
  },
  {
    name: "Gucci",
    category: "Luxury",
    logo: "https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/gucci.svg",
    site: "https://gucci.com",
  },
  {
    name: "Zara",
    category: "Contemporary",
    logo: "https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/zara.svg",
    site: "https://zara.com",
  },
  {
    name: "Balenciaga",
    category: "Luxury Streetwear",
    logo: "https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/balenciaga.svg",
    site: "https://balenciaga.com",
  },
  {
    name: "Levi's",
    category: "Denim & Casuals",
    logo: "https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/levis.svg",
    site: "https://levis.com",
  },
  {
    name: "Louis Vuitton",
    category: "High Atelier",
    logo: "https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/louisvuitton.svg",
    site: "https://louisvuitton.com",
  },
  {
    name: "Prada",
    category: "Haute Couture",
    logo: "https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/prada.svg",
    site: "https://prada.com",
  },
];

const CATEGORY_OPTIONS = [
  { value: "Sportswear", label: "Sportswear" },
  { value: "Athletic Wear", label: "Athletic Wear" },
  { value: "Luxury", label: "Luxury" },
  { value: "Contemporary", label: "Contemporary" },
  { value: "High Atelier", label: "High Atelier" },
  { value: "Haute Couture", label: "Haute Couture" },
  { value: "Street Culture", label: "Street Culture" },
  { value: "Denim & Casuals", label: "Denim & Casuals" },
  { value: "Apparel", label: "Apparel" },
];

const collabBrandSchema = z.object({
  name: z.string().min(1, "Brand name is required"),
  category: z.string().optional(),
  logo_url: z
    .string()
    .url("Must be a valid URL")
    .min(1, "Logo URL is required"),
  website_url: z
    .union([z.string().url("Must be a valid URL"), z.string().length(0)])
    .optional(),
  is_active: z.boolean().default(true),
  display_order: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val) || 0)
    .optional(),
});

export default function AdminCollabBrandModal({
  isOpen,
  onClose,
  brand,
  onSave,
}: Props) {
  const isEditing = !!brand?.id;

  const [imageError, setImageError] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formik = useFormik<CollabBrandItem>({
    initialValues: {
      name: brand?.name ?? "",
      category: brand?.category ?? "Sportswear",
      logo_url: brand?.logo_url ?? "",
      website_url: brand?.website_url ?? "",
      is_active: brand?.is_active ?? true,
      display_order: brand?.display_order ?? 0,
    },

    enableReinitialize: true,

    validate: validateWithZod(collabBrandSchema),

    onSubmit: async (values, { setSubmitting }) => {
      setError(null);

      try {
        await onSave({
          ...values,
          id: brand?.id,
        });

        onClose();
      } catch (err: unknown) {
        const errorObj = err as { message?: string };
        setError(errorObj.message || "Failed to save brand.");
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setImageError(false);
  }, [formik.values.logo_url]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: (typeof PRESET_BRANDS)[0]) => {
    setImageError(false);
    formik.setFieldValue("name", preset.name);
    formik.setFieldValue("category", preset.category);
    formik.setFieldValue("logo_url", preset.logo);
    formik.setFieldValue("website_url", preset.site);
  };

  const inputClass =
    "h-10 w-full rounded-none border border-border/80 bg-background px-3.5 text-xs text-foreground font-mono outline-none transition placeholder:text-muted-foreground focus:border-foreground";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 select-none font-sans antialiased"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-none border border-border/80 bg-card text-card-foreground shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border/80 px-6 py-5 bg-secondary/30">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none border border-border/80 bg-background">
              <Award className="h-4 w-4 text-foreground" />
            </div>

            <div>
              <h2 className="text-base font-serif font-extrabold tracking-tight text-foreground uppercase">
                {isEditing
                  ? "Edit Collaboration Brand"
                  : "Add Collaboration Brand"}
              </h2>

              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground font-mono uppercase">
                {isEditing
                  ? "Update partner brand information displayed in storefront marquee."
                  : "Add partner brand logo to storefront collaboration marquee banner."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-none p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={formik.handleSubmit}
          className="flex-1 space-y-6 overflow-y-auto px-6 py-6 text-xs"
        >
          {/* Error */}
          {error && (
            <div className="flex items-start gap-3 rounded-none border border-rose-300 bg-rose-50 dark:bg-rose-950/60 dark:border-rose-800 px-4 py-3 text-xs text-rose-800 dark:text-rose-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Presets */}
          {!isEditing && (
            <div className="rounded-none border border-border/80 bg-secondary/30 p-4">
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-foreground" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-foreground">
                  Quick Start Presets
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {PRESET_BRANDS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="rounded-none border border-border/80 bg-background px-3 py-1 text-xs font-mono font-bold uppercase text-foreground hover:border-foreground transition cursor-pointer shadow-2xs"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Basic Information */}
          <section className="space-y-4">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-foreground">
                Basic Brand Information
              </h3>
            </div>

            {/* Brand Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="name"
                className="block text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                Brand Name <span className="text-rose-500">*</span>
              </label>

              <input
                id="name"
                type="text"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. Nike, Balenciaga"
                className={inputClass}
              />

              {formik.touched.name && formik.errors.name && (
                <p className="text-xs text-rose-500 font-medium">
                  {String(formik.errors.name)}
                </p>
              )}
            </div>

            {/* Category + Display Order */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="category"
                  className="block text-xs font-semibold uppercase tracking-wider text-foreground"
                >
                  Category
                </label>

                <CustomSelect
                  options={CATEGORY_OPTIONS}
                  value={formik.values.category || "Sportswear"}
                  onChange={(val) => formik.setFieldValue("category", val)}
                  size="sm"
                  triggerClassName="h-10 rounded-none font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="display_order"
                  className="block text-xs font-semibold uppercase tracking-wider text-foreground"
                >
                  Display Order
                </label>

                <input
                  id="display_order"
                  type="number"
                  name="display_order"
                  value={formik.values.display_order}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="0"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Brand Assets */}
          <section className="space-y-4 border-t border-border/60 pt-4">
            <div>
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-foreground">
                Brand Assets & Links
              </h3>
            </div>

            {/* Logo URL */}
            <div className="space-y-1.5">
              <label
                htmlFor="logo_url"
                className="block text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                Logo URL <span className="text-rose-500">*</span>
              </label>

              <div className="relative">
                <ImageIcon className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="logo_url"
                  type="url"
                  name="logo_url"
                  value={formik.values.logo_url}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="https://example.com/logo.svg"
                  className={`${inputClass} pl-9 font-mono`}
                />
              </div>

              {formik.touched.logo_url && formik.errors.logo_url && (
                <p className="text-xs text-rose-500 font-medium">
                  {String(formik.errors.logo_url)}
                </p>
              )}

              {/* High Contrast Logo Preview Frame */}
              <div className="rounded-none border border-border/80 bg-secondary/30 p-4 mt-2">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase text-foreground">
                    Logo Preview
                  </span>

                  {formik.values.logo_url && !imageError && (
                    <span className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 uppercase">
                      <Check className="h-3 w-3" /> Valid Image
                    </span>
                  )}
                </div>

                <div className="flex h-24 items-center justify-center rounded-none border border-dashed border-border/80 bg-slate-950 p-4 relative overflow-hidden">
                  {!formik.values.logo_url ? (
                    <div className="text-center">
                      <ImageIcon className="mx-auto h-5 w-5 text-slate-500" />
                      <p className="mt-1 text-[11px] font-mono uppercase text-slate-400">
                        Enter a logo URL to preview
                      </p>
                    </div>
                  ) : !imageError ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={formik.values.logo_url}
                      alt="Brand logo preview"
                      onError={() => setImageError(true)}
                      className="max-h-12 max-w-[200px] object-contain filter invert contrast-200"
                    />
                  ) : (
                    <div className="text-center">
                      <AlertCircle className="mx-auto h-5 w-5 text-rose-400" />
                      <p className="mt-1 text-[11px] font-mono uppercase text-rose-400 font-medium">
                        Unable to load logo image
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Website */}
            <div className="space-y-1.5">
              <label
                htmlFor="website_url"
                className="block text-xs font-semibold uppercase tracking-wider text-foreground"
              >
                Official Website <span className="text-muted-foreground font-normal">(Optional)</span>
              </label>

              <div className="relative">
                <LinkIcon className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="website_url"
                  type="url"
                  name="website_url"
                  value={formik.values.website_url}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="https://example.com"
                  className={`${inputClass} pl-9 font-mono`}
                />
              </div>

              {formik.touched.website_url && formik.errors.website_url && (
                <p className="text-xs text-rose-500 font-medium">
                  {String(formik.errors.website_url)}
                </p>
              )}
            </div>
          </section>

          {/* Visibility Switch */}
          <section className="flex items-center justify-between rounded-none border border-border/80 bg-secondary/30 p-4">
            <div>
              <p className="text-xs font-mono font-bold text-foreground uppercase tracking-wider">
                Show in Storefront Banner
              </p>
              <p className="mt-0.5 text-[10px] font-mono uppercase text-muted-foreground">
                Display this brand in the public marquee slider.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={formik.values.is_active}
              onClick={() =>
                formik.setFieldValue(
                  "is_active",
                  !formik.values.is_active
                )
              }
              className={`relative h-6 w-11 rounded-none transition cursor-pointer ${formik.values.is_active ? "bg-foreground" : "bg-muted"
                }`}
            >
              <span
                className={`absolute top-1 h-4 w-4 rounded-none transition ${formik.values.is_active ? "left-6 bg-background" : "left-1 bg-muted-foreground"
                  }`}
              />
            </button>
          </section>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-border/80 pt-5">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9 rounded-none border-border/80 bg-background px-4 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={formik.isSubmitting}
              className="h-9 rounded-none bg-foreground px-5 text-xs font-bold uppercase tracking-wider text-background hover:opacity-90 cursor-pointer shadow-2xs"
            >
              {formik.isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Brand"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}