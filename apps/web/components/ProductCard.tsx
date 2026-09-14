"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ShoppingBag, Heart, Check, ImageOff } from "lucide-react";
import { Product } from "@/hooks/use-products";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";

type Props = {
  product: Product;
  onQuickView?: (product: Product) => void;
};

// Helper to check valid image URL
const isValidImg = (url?: string | null): boolean => {
  if (!url || typeof url !== 'string') return false;
  const lower = url.trim().toLowerCase();
  if (lower === '' || lower === 'null' || lower === 'undefined') return false;
  if (lower.includes('example.com') || lower.includes('placeholder.com') || lower.includes('dummy')) return false;
  return true;
};

const ProductCard = ({ product, onQuickView }: Props) => {
  const { has, toggle } = useWishlist();
  const { addItem } = useCart();

  const [mounted, setMounted] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name ?? "Default");
  const [added, setAdded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [manuallySelected, setManuallySelected] = useState(false);

  // Available sizes list
  const sizesList = useMemo(() => {
    if (product.sizes && product.sizes.length > 0) return product.sizes.slice(0, 5);
    return ["S", "M", "L", "XL"];
  }, [product.sizes]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const liked = mounted && has(product.id);

  // Secondary image candidate for smooth hover flip
  const secondaryImage = useMemo(() => {
    if (manuallySelected || !product.images || product.images.length === 0) return null;
    const candidate = product.images.find(
      (img) => isValidImg(img) && img.trim() !== product.image?.trim()
    );
    return candidate || null;
  }, [product, manuallySelected]);

  // Dynamic active image based on selected color
  const activeImage = useMemo(() => {
    if (selectedColor && product.variants && product.variants.length > 0) {
      const colorVar = product.variants.find(
        (v) => v.color?.toLowerCase() === selectedColor.toLowerCase() && isValidImg(v.imageUrl)
      );
      if (colorVar?.imageUrl) return colorVar.imageUrl;
    }
    return isValidImg(product.image) ? product.image : "";
  }, [selectedColor, product]);

  const handleColorSelect = (cName: string) => {
    setSelectedColor(cName);
    setManuallySelected(true);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const defaultSize = sizesList[0] || "M";
    const defaultVariant = product.variants?.find(v => v.color?.toLowerCase() === selectedColor.toLowerCase() && v.size?.toLowerCase() === defaultSize.toLowerCase()) || product.variants?.[0];

    addItem({
      productId: product.id,
      variantId: defaultVariant?.id ? String(defaultVariant.id) : undefined,
      color: selectedColor,
      size: defaultSize,
      quantity: 1,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article
      className="group relative flex flex-col justify-between rounded-xl bg-card border border-border/60 p-3 sm:p-3.5 transition-all duration-300 hover:border-slate-400/50 dark:hover:border-slate-600/50 animate-fade-up select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Top Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-secondary/40">
        <Link href={`/product/${product.slug}`} className="relative block h-full w-full bg-secondary/40">
          {/* Primary Active Image */}
          {isValidImg(activeImage) ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={activeImage}
              src={activeImage}
              alt={product.name}
              loading="lazy"
              width={800}
              height={1000}
              className={cn(
                "h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-102",
                isHovered && secondaryImage && "opacity-0"
              )}
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center text-muted-foreground p-4 bg-secondary">
              <ImageOff className="h-7 w-7 mb-1 opacity-40" />
              <span className="text-[10px]">No Image</span>
            </div>
          )}

          {/* Secondary Hover Image Overlay */}
          {secondaryImage && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={secondaryImage}
              alt=""
              loading="lazy"
              width={800}
              height={1000}
              className={cn(
                "absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-102 pointer-events-none",
                isHovered && "opacity-100"
              )}
            />
          )}
        </Link>

        {/* Top-Left Badge */}
        <div className="absolute left-2.5 top-2.5 z-10 flex items-center gap-1 pointer-events-none">
          {product.badge ? (
            <span
              className={cn(
                "px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider rounded border",
                product.badge.toLowerCase() === "sale"
                  ? "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800"
                  : product.badge.toLowerCase() === "new"
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900"
                    : "bg-background/90 text-foreground border-border"
              )}
            >
              {product.badge}
            </span>
          ) : (
            <span className="bg-background/90 px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-muted-foreground rounded border border-border">
              {product.collection || "Essentials"}
            </span>
          )}
        </div>

        {/* Top-Right Quick Actions: Color Swatches & Active Favorite Wishlist Heart */}
        <div className="absolute right-3 top-3 z-20 flex items-center gap-2">
          {/* Color Selector */}
          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1.5 rounded-full border border-white/40 bg-background/85 px-2 py-1.5 shadow-sm backdrop-blur-md dark:border-white/10">
              {product.colors.slice(0, 4).map((c) => {
                const isSelected =
                  selectedColor.toLowerCase() === c.name.toLowerCase();

                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleColorSelect(c.name);
                    }}
                    title={c.name}
                    aria-label={`Select ${c.name} color`}
                    className={cn(
                      "relative h-3.5 w-3.5 rounded-full transition-all duration-200",
                      "cursor-pointer outline-none",
                      "hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      isSelected
                        ? "scale-110 ring-2 ring-foreground/80 ring-offset-1 ring-offset-background"
                        : "opacity-70 hover:opacity-100"
                    )}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          )}

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggle(product.id);
            }}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-full",
              "border border-white/40 bg-background/85 shadow-sm backdrop-blur-md",
              "transition-all duration-200",
              "hover:scale-105 hover:bg-background",
              "active:scale-95",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              "dark:border-white/10",
              liked &&
              "border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-900 dark:bg-rose-950/80"
            )}
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-all duration-200",
                liked
                  ? "fill-rose-500 text-rose-500"
                  : "text-muted-foreground group-hover:text-foreground"
              )}
            />
          </button>
        </div>
      </div>

      {/* Product Title & Pricing */}
      <div className="mt-3 flex flex-col justify-between flex-1 px-0.5">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {product.collection || "Essentials"}
            </span>

            {/* Discount Pill Badge */}
            {product.compareAt && product.compareAt > product.price && (
              <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/80 dark:bg-emerald-950/60 dark:border-emerald-800">
                {Math.round(((product.compareAt - product.price) / product.compareAt) * 100)}% OFF
              </span>
            )}
          </div>

          <h3 className="mt-1 font-sans text-sm font-medium text-foreground tracking-tight group-hover:text-primary transition-colors line-clamp-1">
            <Link href={`/product/${product.slug}`}>
              {product.name}
            </Link>
          </h3>
        </div>

        {/* Display Available Sizes */}
        <div className="mt-2.5">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-slate-500 text-[10px] uppercase tracking-wider">Sizes</span>
          </div>

          <div className="flex flex-wrap gap-1" aria-label="Available sizes">
            {sizesList.map((sz) => (
              <span
                key={sz}
                className="h-6 min-w-[28px] px-1.5 rounded border border-border/60 bg-secondary/30 text-muted-foreground text-[10px] font-medium flex items-center justify-center pointer-events-none select-none"
              >
                {sz}
              </span>
            ))}
          </div>
        </div>

        {/* Pricing & Actions */}
        <div className="mt-3 pt-2.5 border-t border-border/50 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground tracking-tight">
              ${product.price.toFixed(2)}
            </span>
            {product.compareAt != null && product.compareAt > product.price && (
              <span className="text-[11px] text-muted-foreground line-through font-normal">
                ${product.compareAt.toFixed(2)}
              </span>
            )}
          </div>

          {/* Action Trigger Buttons */}
          <div className="flex items-center gap-1.5">
            {onQuickView && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onQuickView(product);
                }}
                title="Quick View"
                className="h-8 px-2.5 rounded border border-border/80 bg-secondary/40 hover:bg-secondary text-muted-foreground hover:text-foreground text-xs font-medium flex items-center justify-center transition cursor-pointer"
              >
                <span>View</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleAddToCart}
              className={cn(
                "h-8 px-3 rounded font-medium text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 border",
                added
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-slate-900 text-white hover:bg-slate-800 border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 dark:border-slate-100"
              )}
            >
              {added ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Added
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" /> Add
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
