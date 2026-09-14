"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, notFound } from "next/navigation";
import { useProducts } from "@/hooks/use-products";
import { useProduct } from "@/hooks/use-product";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useRecentlyViewed } from "@/context/RecentlyViewedContext";
import { useWishlist } from "@/context/WishlistContext";
import { Minus, Plus, Truck, RotateCcw, Shield, Loader2, CheckCircle, AlertTriangle, PackageX, ImageOff, ChevronLeft, ChevronRight, Heart, CreditCard } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import { cn } from "@/lib/utils";

const ProductDetail = () => {
    const router = useRouter();
    const { slug } = useParams() as { slug: string };
    const { product, loading, error } = useProduct(slug);
    const allProducts = useProducts();
    const { addItem } = useCart();
    const { push } = useRecentlyViewed();
    const wishlist = useWishlist();

    const [color, setColor] = useState("");
    const [size, setSize] = useState<string>("");
    const [qty, setQty] = useState(1);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [addedFeedback, setAddedFeedback] = useState(false);

    // Auto-select initial color & size when product loads
    useEffect(() => {
        if (product) {
            const firstVar = product.variants?.[0];
            if (firstVar) {
                if (firstVar.color) setColor(firstVar.color);
                if (firstVar.size) setSize(firstVar.size);
            } else {
                if (product.colors.length > 0) setColor(product.colors[0].name);
                if (product.sizes.length > 0) setSize(product.sizes[0]);
            }
            push(product.id);
        }
    }, [product, push]);

    // Sizes available for the currently selected color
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

    // Handle Color selection & auto-select valid size for new color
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

    // Active variant resolution based on selected color and size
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

    // Dynamic price calculation based on active variant or base product
    const price = activeVariant ? activeVariant.priceCents / 100 : (product?.price ?? 0);
    const compareAt = activeVariant
        ? (activeVariant.compareAtPriceCents ? activeVariant.compareAtPriceCents / 100 : undefined)
        : product?.compareAt;

    // Helper to check valid image URL
    const isValidImg = (url?: string | null): boolean => {
        if (!url || typeof url !== 'string') return false;
        const lower = url.trim().toLowerCase();
        if (lower === '' || lower === 'null' || lower === 'undefined') return false;
        if (lower.includes('example.com') || lower.includes('placeholder.com') || lower.includes('dummy')) return false;
        return true;
    };

    // Build dynamic gallery thumbnails for each variant/color option or product image
    const galleryItems = useMemo(() => {
        if (!product) return [];

        if (product.variants && product.variants.length > 0) {
            const items: { src: string; color: string; size: string; key: string }[] = [];
            const seenColors = new Set<string>();

            for (const v of product.variants) {
                const cName = v.color || "Default";
                if (!seenColors.has(cName.toLowerCase())) {
                    seenColors.add(cName.toLowerCase());

                    // Find first valid variant image for this color
                    const matchingVariants = product.variants.filter(
                        (varItem) => varItem.color?.toLowerCase() === cName.toLowerCase()
                    );
                    const validVariantImg = matchingVariants.find((varItem) => isValidImg(varItem.imageUrl))?.imageUrl;
                    const finalSrc = validVariantImg || product.image || "";

                    items.push({
                        src: finalSrc,
                        color: cName,
                        size: v.size || "",
                        key: `var-${v.id}-${cName}`,
                    });
                }
            }

            if (items.length > 1) return items;
        }

        const allImages = [product.image, ...(product.images ?? [])].filter(Boolean);
        const uniqueImages = Array.from(new Set(allImages));
        return uniqueImages.map((src, i) => ({
            src,
            color: "",
            size: "",
            key: `img-${i}`,
        }));
    }, [product]);

    // Dynamic image resolution: active variant image -> valid color variant image -> product image
    const mainImage = useMemo(() => {
        if (selectedImage !== null && isValidImg(selectedImage)) return selectedImage;

        if (isValidImg(activeVariant?.imageUrl)) return activeVariant!.imageUrl!;

        // Fallback 1: Any variant matching current color with a valid image
        if (color && product?.variants) {
            const colorVariantImg = product.variants.find(
                (v) => v.color?.toLowerCase() === color.toLowerCase() && isValidImg(v.imageUrl)
            )?.imageUrl;
            if (colorVariantImg) return colorVariantImg;
        }

        // Fallback 2: Any variant in product with valid image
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

    const stock = activeVariant?.stockQuantity ?? 10;
    const isOutOfStock = stock === 0;

    const related = useMemo(
        () => allProducts.filter((p) => p.id !== product?.id).slice(0, 4),
        [allProducts, product],
    );

    const handleAdd = () => {
        if (isOutOfStock) return;
        if (!product) return;
        addItem({
            productId: product.id,
            variantId: activeVariant?.id ? String(activeVariant.id) : undefined,
            color: color || "Default",
            size: size || "Standard",
            quantity: qty,
        });
        setAddedFeedback(true);
        setTimeout(() => setAddedFeedback(false), 1800);
    };

    const handleBuyNow = () => {
        if (isOutOfStock || !product) return;
        addItem({
            productId: product.id,
            variantId: activeVariant?.id ? String(activeVariant.id) : undefined,
            color: color || "Default",
            size: size || "Standard",
            quantity: qty,
        });
        router.push("/checkout");
    };

    if (loading) {
        return (
            <section className="container-page py-10 lg:py-16 select-none font-sans antialiased animate-pulse">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                    {/* Left Skeleton Image Gallery */}
                    <div className="lg:col-span-7 flex flex-col gap-4">
                        <div className="aspect-[4/5] w-full bg-secondary border border-border/80 rounded-none" />
                        <div className="flex items-center gap-3">
                            <div className="h-16 w-16 bg-secondary border border-border/80 rounded-none" />
                            <div className="h-16 w-16 bg-secondary border border-border/80 rounded-none" />
                            <div className="h-16 w-16 bg-secondary border border-border/80 rounded-none" />
                        </div>
                    </div>
                    {/* Right Skeleton Details */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="h-4 w-32 bg-secondary border border-border/80 rounded-none" />
                        <div className="h-8 w-3/4 bg-secondary border border-border/80 rounded-none" />
                        <div className="h-6 w-24 bg-secondary border border-border/80 rounded-none" />
                        <div className="h-20 w-full bg-secondary border border-border/80 rounded-none" />
                        <div className="h-12 w-full bg-foreground/20 border border-foreground/30 rounded-none" />
                    </div>
                </div>
            </section>
        );
    }

    if (error || !product) {
        notFound();
        return null;
    }

    const hasVariants = Boolean(product.variants && product.variants.length > 0);

    const handleThumbnailClick = (item: { src: string; color: string; size: string }) => {
        setSelectedImage(item.src);
        if (item.color) setColor(item.color);
        if (item.size) setSize(item.size);
    };

    const handlePrevSlide = () => {
        if (!galleryItems.length) return;
        const prevIdx = (currentSlideIndex - 1 + galleryItems.length) % galleryItems.length;
        handleThumbnailClick(galleryItems[prevIdx]);
    };

    const handleNextSlide = () => {
        if (!galleryItems.length) return;
        const nextIdx = (currentSlideIndex + 1) % galleryItems.length;
        handleThumbnailClick(galleryItems[nextIdx]);
    };

    return (
        <>
            <section className="container-page py-8 lg:py-12">
                <nav className="text-xs text-muted-foreground mb-6 flex items-center gap-1.5">
                    <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
                    <span>/</span>
                    <Link href="/clothing" className="hover:text-foreground transition-colors">Shop</Link>
                    <span>/</span>
                    <span className="text-foreground font-medium">{product.name}</span>
                </nav>

                <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                    {/* Gallery */}
                    <div className={cn("grid gap-3", galleryItems.length > 1 ? "sm:grid-cols-[80px_1fr]" : "grid-cols-1")}>
                        {galleryItems.length > 1 && (
                            <div className="hidden sm:flex flex-col gap-3">
                                {galleryItems.map((item, index) => {
                                    const isSelectedColor = Boolean(
                                        item.color && color && item.color.toLowerCase() === color.toLowerCase()
                                    );
                                    const isSelectedSrc = Boolean(selectedImage !== null && selectedImage === item.src);
                                    const isActive = item.color
                                        ? isSelectedColor
                                        : (isSelectedSrc || (index === 0 && selectedImage === null));

                                    return (
                                        <button
                                            key={item.key}
                                            onClick={() => handleThumbnailClick(item)}
                                            aria-label={item.color ? `Select ${item.color}` : "View Image"}
                                            className={cn(
                                                "aspect-square border p-0.5 overflow-hidden rounded-md bg-secondary transition-all relative group cursor-pointer",
                                                isActive
                                                    ? "border-foreground scale-105 opacity-100 shadow-xs"
                                                    : "border-border hover:border-foreground/50 opacity-80 hover:opacity-100",
                                            )}
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={item.src}
                                                alt={item.color || "Thumbnail"}
                                                className="h-full rounded-md w-full object-cover object-top bg-muted"
                                                loading="lazy"
                                                onError={(e) => {
                                                    if (product?.image && e.currentTarget.src !== product.image) {
                                                        e.currentTarget.src = product.image;
                                                    }
                                                }}
                                            />
                                            {item.color && (
                                                <span
                                                    className={cn(
                                                        "absolute bottom-0 inset-x-0 py-0.5 text-[9px] font-semibold text-center uppercase tracking-wider transition-colors",
                                                        isActive ? "bg-foreground text-background" : "bg-black/65 text-white backdrop-blur-[2px]"
                                                    )}
                                                >
                                                    {item.color}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                        <div className="aspect-[4/5] overflow-hidden rounded-md bg-secondary relative border border-border group select-none">
                            {product.badge && (
                                <span className={cn(
                                    "absolute top-3 left-3 z-10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest transition-transform group-hover:scale-105 shadow-xs",
                                    product.badge === "Sale"
                                        ? "bg-accent text-accent-foreground"
                                        : product.badge === "New"
                                            ? "bg-foreground text-background"
                                            : "bg-background/95 text-foreground"
                                )}>
                                    {product.badge}
                                </span>
                            )}

                            {/* Slider Navigation Arrows */}
                            {galleryItems.length > 1 && (
                                <>
                                    <button
                                        onClick={handlePrevSlide}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-background/80 hover:bg-background text-foreground shadow-md backdrop-blur-xs flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 cursor-pointer"
                                        aria-label="Previous Slide"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={handleNextSlide}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-background/80 hover:bg-background text-foreground shadow-md backdrop-blur-xs flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 hover:scale-110 active:scale-95 cursor-pointer"
                                        aria-label="Next Slide"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>

                                    {/* Slider Dot Indicators */}
                                    <div className="absolute bottom-3 inset-x-0 z-20 flex justify-center gap-1.5">
                                        {galleryItems.map((item, idx) => (
                                            <button
                                                key={item.key}
                                                onClick={() => handleThumbnailClick(item)}
                                                className={cn(
                                                    "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                                                    currentSlideIndex === idx
                                                        ? "w-6 bg-foreground shadow-xs"
                                                        : "w-1.5 bg-foreground/30 hover:bg-foreground/60"
                                                )}
                                                aria-label={`Go to slide ${idx + 1}`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}

                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                key={mainImage || color}
                                src={mainImage}
                                alt={product.name}
                                width={800}
                                height={1000}
                                onError={(e) => {
                                    if (product?.image && e.currentTarget.src !== product.image) {
                                        e.currentTarget.src = product.image;
                                    }
                                }}
                                className="h-full w-full object-cover transition-all duration-500 ease-out animate-in fade-in slide-in-from-right-8 duration-500 group-hover:scale-105"
                            />
                        </div>
                    </div>

                    {/* Info */}
                    <div className="relative z-base lg:sticky lg:top-28 lg:self-start">
                        <div className="flex items-center justify-between">
                            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{product.collection}</p>
                            {activeVariant?.sku && (
                                <span key={activeVariant.sku} className="text-[11px] font-mono text-muted-foreground animate-in fade-in duration-300">
                                    SKU: {activeVariant.sku}
                                </span>
                            )}
                        </div>

                        <h1 className="mt-2 font-serif text-3xl sm:text-4xl">{product.name}</h1>

                        {/* Price */}
                        <div className="mt-3 flex items-baseline gap-3">
                            <span key={price} className="text-2xl font-semibold animate-in fade-in duration-300">${price.toFixed(2)}</span>
                            {compareAt && compareAt > price && (
                                <span className="text-base text-muted-foreground line-through">${compareAt.toFixed(2)}</span>
                            )}
                            {compareAt && compareAt > price && (
                                <span className="text-xs uppercase tracking-widest text-accent font-semibold">
                                    Save ${(compareAt - price).toFixed(2)}
                                </span>
                            )}
                        </div>

                        {/* Stock Status Indicator */}
                        <div className="mt-3 flex items-center gap-2 text-xs">
                            {isOutOfStock ? (
                                <span className="inline-flex items-center gap-1.5 text-destructive font-medium">
                                    <PackageX className="h-3.5 w-3.5" /> Out of stock
                                </span>
                            ) : stock <= 5 ? (
                                <span className="inline-flex items-center gap-1.5 text-amber-600 font-medium">
                                    <AlertTriangle className="h-3.5 w-3.5" /> Only {stock} left in stock - order soon
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 text-emerald-600 font-medium">
                                    <span className="relative flex h-2 w-2 mr-0.5">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                    </span>
                                    In stock ready to ship
                                </span>
                            )}
                        </div>

                        <p className="mt-6 text-muted-foreground text-sm leading-relaxed">{product.description}</p>

                        {/* Color Selection (rendered if variants contain colors) */}
                        {product.colors.length > 0 && (
                            <div className="mt-8">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-semibold uppercase tracking-widest flex items-center gap-1.5">
                                        Color: <span key={color} className="text-foreground normal-case font-medium animate-in fade-in slide-in-from-left-1 duration-200">{color}</span>
                                    </p>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-3">
                                    {product.colors.map((c) => {
                                        const isSelected = color === c.name;
                                        return (
                                            <button
                                                key={c.name}
                                                onClick={() => handleColorSelect(c.name)}
                                                aria-label={c.name}
                                                className={cn(
                                                    "h-10 w-10 rounded-full border-2 p-0.5 relative transition-all duration-300 ease-out transform active:scale-95 cursor-pointer",
                                                    isSelected
                                                        ? "border-foreground scale-110 ring-4 ring-foreground/15 shadow-md"
                                                        : "border-border hover:border-foreground/60 hover:scale-105 hover:shadow-xs",
                                                )}
                                            >
                                                <span className="block h-full w-full rounded-full border border-black/10 transition-transform duration-200" style={{ backgroundColor: c.hex }} />
                                                {isSelected && (
                                                    <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-foreground text-background flex items-center justify-center text-[8px] font-bold shadow-xs animate-in zoom-in duration-200">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Size Selection (only showing sizes available for selected color) */}
                        {product.sizes.length > 0 && (
                            <div className="mt-6">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-semibold uppercase tracking-widest">Size</p>
                                    <button className="text-xs underline underline-offset-4 text-muted-foreground hover:text-foreground transition-colors">Size Guide</button>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-2.5">
                                    {product.sizes
                                        .filter((s) => availableSizesForColor.has(s))
                                        .map((s) => {
                                            const isSelected = size === s;
                                            return (
                                                <button
                                                    key={s}
                                                    onClick={() => {
                                                        setSize(s);
                                                        setSelectedImage(null);
                                                    }}
                                                    className={cn(
                                                        "h-11 min-w-[54px] px-4 border text-sm font-medium transition-all duration-200 transform active:scale-95 cursor-pointer relative overflow-hidden rounded-xs",
                                                        isSelected
                                                            ? "border-foreground bg-foreground text-background shadow-md scale-[1.03] font-semibold"
                                                            : "border-border hover:border-foreground hover:-translate-y-0.5 hover:shadow-xs text-foreground bg-background",
                                                    )}
                                                >
                                                    {s}
                                                </button>
                                            );
                                        })}
                                </div>
                                {!size && hasVariants && <p className="mt-2 text-xs text-muted-foreground animate-pulse">Please select a size</p>}
                            </div>
                        )}

                        {/* Qty + Add to Bag */}
                        <div className="mt-6 flex items-stretch gap-3">
                            <div className="flex items-center border border-border">
                                <button
                                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                                    disabled={isOutOfStock}
                                    className="grid h-12 w-12 place-items-center hover:bg-secondary disabled:opacity-40"
                                    aria-label="Decrease"
                                >
                                    <Minus className="h-4 w-4" />
                                </button>
                                <span className="w-10 text-center font-medium text-sm">{qty}</span>
                                <button
                                    onClick={() => setQty((q) => q + 1)}
                                    disabled={isOutOfStock}
                                    className="grid h-12 w-12 place-items-center hover:bg-secondary disabled:opacity-40"
                                    aria-label="Increase"
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>
                            <div className="flex-1 flex flex-col sm:flex-row gap-2">
                                <Button
                                    onClick={handleAdd}
                                    size="lg"
                                    variant="outline"
                                    disabled={isOutOfStock}
                                    className={cn(
                                        "flex-1 h-12 text-xs uppercase tracking-widest font-semibold transition-all",
                                        addedFeedback && "bg-accent border-accent text-accent-foreground",
                                    )}
                                >
                                    {isOutOfStock
                                        ? "Out of Stock"
                                        : addedFeedback
                                            ? "✓ Added to bag"
                                            : `Add to bag — $${(price * qty).toFixed(2)}`}
                                </Button>
                                <Button
                                    onClick={handleBuyNow}
                                    size="lg"
                                    disabled={isOutOfStock}
                                    className="flex-1 h-12 text-xs uppercase tracking-widest font-bold bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center gap-2"
                                >
                                    <CreditCard className="h-4 w-4" /> Buy Now
                                </Button>
                                <button
                                    onClick={() => {
                                        if (product && wishlist) {
                                            wishlist.toggle(String(product.id));
                                        }
                                    }}
                                    className="h-12 w-12 border border-border bg-background hover:bg-secondary hover:border-foreground flex items-center justify-center transition-all flex-shrink-0"
                                    aria-label={product && wishlist?.has(String(product.id)) ? "Remove from wishlist" : "Add to wishlist"}
                                >
                                    <Heart 
                                        className={cn(
                                            "h-5 w-5 transition-colors",
                                            product && wishlist?.has(String(product.id)) ? "fill-red-500 text-red-500" : "text-foreground"
                                        )} 
                                    />
                                </button>
                            </div>
                        </div>

                        {/* Perks */}
                        <ul className="mt-8 grid grid-cols-3 gap-3 text-xs text-muted-foreground">
                            <li className="flex flex-col items-center gap-1.5 border border-border p-3 text-center rounded-sm">
                                <Truck className="h-4 w-4 text-foreground/80" /> Free shipping over $35
                            </li>
                            <li className="flex flex-col items-center gap-1.5 border border-border p-3 text-center rounded-sm">
                                <RotateCcw className="h-4 w-4 text-foreground/80" /> 14-day returns
                            </li>
                            <li className="flex flex-col items-center gap-1.5 border border-border p-3 text-center rounded-sm">
                                <Shield className="h-4 w-4 text-foreground/80" /> 100% Cotton 240 GSM
                            </li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* Related & Recently Viewed */}
            {related.length > 0 && (
                <section className="border-t border-border py-16">
                    <div className="container-page">
                        <h3 className="font-serif text-2xl mb-8">You may also like</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {related.map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <RecentlyViewed />
        </>
    );
};

export default ProductDetail;
