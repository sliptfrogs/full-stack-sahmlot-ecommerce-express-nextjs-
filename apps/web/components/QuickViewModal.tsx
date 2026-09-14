"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Heart, X, CreditCard, ChevronLeft, ChevronRight, ImageOff, ShoppingBag } from "lucide-react";
import { Product } from "@/hooks/use-products";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { cn } from "@/lib/utils";

type Props = { product: Product | null; onClose: () => void };

const QuickViewModal = ({ product, onClose }: Props) => {
  const router = useRouter();
  const { addItem } = useCart();
  const { toggle, has } = useWishlist();
  const modalRef = useRef<HTMLDivElement>(null);

  // Color & Size selection state
  const [color, setColor] = useState(product?.colors[0]?.name ?? "");
  const [size, setSize] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleBuyNow = () => {
    if (!product) return;
    const selectedSize = size || product.sizes[0] || "M";
    const selectedColor = color || product.colors[0]?.name || "Default";
    const defaultVariant = product.variants?.find(v => v.color?.toLowerCase() === selectedColor?.toLowerCase() && v.size?.toLowerCase() === selectedSize?.toLowerCase()) || product.variants?.[0];
    addItem({ productId: product.id, variantId: defaultVariant?.id ? String(defaultVariant.id) : undefined, color: selectedColor, size: selectedSize, quantity: 1 });
    onClose();
    router.push("/checkout");
  };

  // Helper to check valid image URL
  const isValidImg = (url?: string | null): boolean => {
    if (!url || typeof url !== 'string') return false;
    const lower = url.trim().toLowerCase();
    if (lower === '' || lower === 'null' || lower === 'undefined') return false;
    if (lower.includes('example.com') || lower.includes('placeholder.com') || lower.includes('dummy')) return false;
    return true;
  };

  // Derive sizes available for the currently selected color
  const availableSizesForColor = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) {
      return new Set(product?.sizes ?? []);
    }
    if (!color) {
      return new Set(product.variants.map((v) => v.size));
    }
    const matching = product.variants.filter(
      (v) => v.color.toLowerCase() === color.toLowerCase() && v.isActive !== false
    );
    return new Set(matching.map((v) => v.size));
  }, [product, color]);

  // Active variant based on selected color & size
  const activeVariant = useMemo(() => {
    if (!product?.variants || product.variants.length === 0) return null;
    return (
      product.variants.find((v) => {
        const matchColor = !color || v.color.toLowerCase() === color.toLowerCase();
        const matchSize = !size || v.size.toLowerCase() === size.toLowerCase();
        return matchColor && matchSize;
      }) ??
      product.variants.find((v) => !color || v.color.toLowerCase() === color.toLowerCase()) ??
      product.variants[0]
    );
  }, [product, color, size]);

  // Dynamic gallery thumbnails
  const galleryItems = useMemo(() => {
    if (!product) return [];

    if (product.variants && product.variants.length > 0) {
      const items: { src: string; color: string; key: string }[] = [];
      const seenColors = new Set<string>();

      for (const v of product.variants) {
        const cName = v.color || "Default";
        if (!seenColors.has(cName.toLowerCase())) {
          seenColors.add(cName.toLowerCase());

          const matchingVariants = product.variants.filter(
            (varItem) => varItem.color?.toLowerCase() === cName.toLowerCase()
          );
          const validVariantImg = matchingVariants.find((varItem) => isValidImg(varItem.imageUrl))?.imageUrl;
          const finalSrc = validVariantImg || product.image || "";

          items.push({
            src: finalSrc,
            color: cName,
            key: `var-${v.id}-${cName}`,
          });
        }
      }

      if (items.length > 0) return items;
    }

    const allImages = [product.image, ...(product.images ?? [])].filter(Boolean);
    const uniqueImages = Array.from(new Set(allImages));
    return uniqueImages.map((src, i) => ({
      src,
      color: "",
      key: `img-${i}`,
    }));
  }, [product]);

  // Dynamic main image resolution
  const mainImage = useMemo(() => {
    if (selectedImage !== null && isValidImg(selectedImage)) return selectedImage;
    if (isValidImg(activeVariant?.imageUrl)) return activeVariant!.imageUrl!;
    if (color && product?.variants) {
      const colorVariantImg = product.variants.find(
        (v) => v.color?.toLowerCase() === color.toLowerCase() && isValidImg(v.imageUrl)
      )?.imageUrl;
      if (colorVariantImg) return colorVariantImg;
    }
    const anyValidVariantImg = product?.variants?.find((v) => isValidImg(v.imageUrl))?.imageUrl;
    if (anyValidVariantImg) return anyValidVariantImg;

    return product?.image || galleryItems[0]?.src || "";
  }, [selectedImage, activeVariant, color, product, galleryItems]);

  const currentSlideIndex = useMemo(() => {
    if (!galleryItems.length) return 0;
    const idx = galleryItems.findIndex((item) =>
      item.color ? item.color.toLowerCase() === color.toLowerCase() : item.src === mainImage
    );
    return idx >= 0 ? idx : 0;
  }, [galleryItems, color, mainImage]);

  const handleColorSelect = (newColor: string) => {
    setColor(newColor);
    setSelectedImage(null);

    if (product?.variants && product.variants.length > 0) {
      const variantsForNewColor = product.variants.filter(
        (v) => v.color.toLowerCase() === newColor.toLowerCase() && v.isActive !== false
      );
      const validSizes = Array.from(new Set(variantsForNewColor.map((v) => v.size)));
      if (validSizes.length > 0 && !validSizes.includes(size)) {
        setSize(validSizes[0]);
      }
    }
  };

  const handlePrevSlide = () => {
    if (galleryItems.length <= 1) return;
    const prevIdx = (currentSlideIndex - 1 + galleryItems.length) % galleryItems.length;
    const targetItem = galleryItems[prevIdx];
    if (targetItem.color) {
      handleColorSelect(targetItem.color);
    } else {
      setSelectedImage(targetItem.src);
    }
  };

  const handleNextSlide = () => {
    if (galleryItems.length <= 1) return;
    const nextIdx = (currentSlideIndex + 1) % galleryItems.length;
    const targetItem = galleryItems[nextIdx];
    if (targetItem.color) {
      handleColorSelect(targetItem.color);
    } else {
      setSelectedImage(targetItem.src);
    }
  };

  useEffect(() => {
    if (product) {
      const initialColor = product.colors[0]?.name ?? "";
      setColor(initialColor);
      setSelectedImage(null);
      if (product.variants && product.variants.length > 0) {
        const initialVariants = product.variants.filter(
          (v) => (!initialColor || v.color.toLowerCase() === initialColor.toLowerCase()) && v.isActive !== false
        );
        const validSizes = Array.from(new Set(initialVariants.map((v) => v.size)));
        if (validSizes.length > 0) {
          setSize(validSizes[0]);
        }
      } else if (product.sizes.length > 0) {
        setSize(product.sizes[0]);
      }
    }
  }, [product]);

  useEffect(() => {
    if (product) {
      document.body.style.overflow = "hidden";
      modalRef.current?.focus();
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [product]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!product) return null;

  const handleAdd = () => {
    if (!size) return;
    const activeVariant = product.variants?.find(v => v.color?.toLowerCase() === color?.toLowerCase() && v.size?.toLowerCase() === size?.toLowerCase()) || product.variants?.[0];
    addItem({ productId: product.id, variantId: activeVariant?.id ? String(activeVariant.id) : undefined, color, size, quantity: 1 });
    onClose();
  };

  const liked = has(product.id);
  const price = activeVariant ? activeVariant.priceCents / 100 : product.price;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div
        ref={modalRef}
        className="relative z-50 grid w-full max-w-3xl grid-cols-1 sm:grid-cols-2 overflow-hidden bg-background rounded-xl border border-border shadow-xl max-h-[90vh] outline-none"
        tabIndex={-1}
      >
        {/* Close Trigger Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-3 top-3 z-30 grid h-7 w-7 place-items-center rounded bg-background/90 text-slate-500 hover:text-foreground border border-border shadow-xs transition cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        {/* Left Column: Image Canvas & Thumbnails */}
        <div className="flex flex-col bg-secondary/30 relative overflow-hidden p-4">
          <div className="relative aspect-[4/5] sm:aspect-auto sm:h-[400px] w-full overflow-hidden rounded-lg bg-secondary/40 border border-border/50">
            {isValidImg(mainImage) ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                key={mainImage}
                src={mainImage}
                alt={product.name}
                className="h-full w-full object-cover transition-opacity duration-300 animate-in fade-in"
              />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-muted-foreground p-4">
                <ImageOff className="h-8 w-8 mb-1 opacity-40" />
                <span className="text-xs">No image</span>
              </div>
            )}

            {/* Slide Arrows */}
            {galleryItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 grid h-7 w-7 place-items-center rounded bg-background/90 text-foreground border border-border hover:bg-background transition cursor-pointer"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 grid h-7 w-7 place-items-center rounded bg-background/90 text-foreground border border-border hover:bg-background transition cursor-pointer"
                  aria-label="Next slide"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {galleryItems.length > 1 && (
            <div className="flex items-center gap-1.5 pt-3 overflow-x-auto">
              {galleryItems.map((item, idx) => {
                const isCurrent = currentSlideIndex === idx;
                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      if (item.color) {
                        handleColorSelect(item.color);
                      } else {
                        setSelectedImage(item.src);
                      }
                    }}
                    className={cn(
                      "relative h-10 w-10 shrink-0 overflow-hidden rounded border transition-all cursor-pointer",
                      isCurrent ? "border-slate-900 dark:border-slate-100 scale-102" : "border-border opacity-60 hover:opacity-100"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.src} alt="" className="h-full w-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Product Info & Actions */}
        <div className="flex flex-col p-5 sm:p-6 overflow-y-auto max-h-[75vh] sm:max-h-none text-xs">
          <p className="text-[10px] uppercase tracking-wider font-medium text-muted-foreground">
            {product.collection || "Essentials"}
          </p>
          <h2 id="quick-view-title" className="mt-0.5 font-sans text-xl font-semibold tracking-tight text-foreground">
            {product.name}
          </h2>

          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-lg font-semibold text-foreground">${price.toFixed(2)}</span>
            {product.compareAt != null && product.compareAt > price && (
              <span className="text-xs text-muted-foreground line-through font-normal">
                ${product.compareAt.toFixed(2)}
              </span>
            )}
          </div>

          <p className="mt-3 text-xs text-muted-foreground leading-relaxed line-clamp-3">
            {product.description}
          </p>

          {/* Color Selection */}
          <div className="mt-5">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mb-2">
              Color: <span className="text-foreground font-semibold normal-case">{color}</span>
            </p>
            <div className="flex gap-2" role="radiogroup" aria-label="Product colors">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => handleColorSelect(c.name)}
                  aria-label={c.name}
                  aria-checked={color === c.name}
                  role="radio"
                  className={cn(
                    "h-6 w-6 rounded-full border transition-all cursor-pointer",
                    color.toLowerCase() === c.name.toLowerCase()
                      ? "border-slate-900 ring-2 ring-slate-400 dark:border-slate-100 scale-110"
                      : "border-border hover:border-slate-400 opacity-80"
                  )}
                  style={{ backgroundColor: c.hex }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Color-Based Size Selection */}
          <div className="mt-4">
            <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mb-2">Size</p>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Product sizes">
              {product.sizes
                .filter((s) => availableSizesForColor.has(s))
                .map((s) => {
                  const isSelected = size === s;
                  return (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      aria-pressed={isSelected}
                      className={cn(
                        "h-8 min-w-[36px] px-2.5 rounded border text-xs font-medium transition-all cursor-pointer flex items-center justify-center",
                        isSelected
                          ? "border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900 font-semibold shadow-xs"
                          : "border-border/70 bg-secondary/30 text-muted-foreground hover:border-slate-400 hover:text-foreground"
                      )}
                    >
                      {s}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-6 pt-4 border-t border-border flex items-center gap-2">
            <Button
              onClick={handleAdd}
              disabled={!size}
              className="flex-1 rounded-md h-9 text-xs font-medium uppercase tracking-wider bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 cursor-pointer shadow-none"
            >
              <ShoppingBag className="h-3.5 w-3.5 mr-1.5" />
              {size ? "Add to Bag" : "Select Size"}
            </Button>

            <Button
              onClick={handleBuyNow}
              variant="outline"
              className="flex-1 rounded-md h-9 text-xs font-medium uppercase tracking-wider border-border text-foreground hover:bg-secondary cursor-pointer"
            >
              <CreditCard className="h-3.5 w-3.5 mr-1.5" /> Buy Now
            </Button>

            <button
              type="button"
              onClick={() => toggle(product.id)}
              aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
              className="h-9 w-9 rounded-md border border-border bg-background hover:bg-secondary flex items-center justify-center text-foreground transition cursor-pointer shrink-0"
            >
              <Heart className={cn("h-4 w-4 transition-colors", liked && "fill-rose-500 text-rose-500")} />
            </button>
          </div>

          {/* View Full Product Link */}
          <Link
            href={`/product/${product.slug}`}
            onClick={onClose}
            className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            View full details <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default QuickViewModal;
