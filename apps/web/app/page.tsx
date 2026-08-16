"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState, useEffect } from "react";
import { ArrowRight, Leaf, Package, RotateCcw, Shield, Sparkles } from "lucide-react";
import { useProducts } from "@/hooks/use-products";
import ProductCard from "@/components/ProductCard";
import HeroSection from "@/components/HeroSection";
import TrustBar from "@/components/TrustBar";
import BrandMarquee from "@/components/BrandMarquee";
import FeatureShowcase from "@/components/FeatureShowcase";
import TopCategories from "@/components/TopCategories";
import QuickViewModal from "@/components/QuickViewModal";
import { Button } from "@/components/ui/button";
import { Product } from "@/hooks/use-products";
import CollectionSlider from "@/components/CollectionSlider";
import { cn } from "@/lib/utils";

const collections = [
  {
    id: "1",
    title: "SAVAGE COLLECTION",
    subtitle: "Bold & Unapologetic",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format",
  },
  {
    id: "2",
    title: "INVASION OF IDENTITY",
    subtitle: "Defy Conformity",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&auto=format",
  },
  {
    id: "3",
    title: "CHECKMATE IN MOTION",
    subtitle: "Strategic Elegance",
    image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&auto=format",
  },
  {
    id: "4",
    title: "ESSENTIALS COLLECTION",
    subtitle: "Timeless Classics",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&auto=format",
  },
];

// Dynamically import RecentlyViewed with SSR disabled
const RecentlyViewed = dynamic(
  () => import("@/components/RecentlyViewed"),
  { ssr: false }
);

export default function Home() {
  const products = useProducts();
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState<"new" | "bestselling" | "featured">("new");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const getUniqueProducts = (list: Product[], max = 8): Product[] => {
    const seen = new Set<string | number>();
    const result: Product[] = [];
    for (const item of list) {
      if (item && item.id != null && !seen.has(item.id)) {
        seen.add(item.id);
        result.push(item);
      }
      if (result.length >= max) break;
    }
    return result;
  };

  const newProducts = getUniqueProducts(products, 8);
  const bestSelling = getUniqueProducts(
    products.filter((p) => p.compareAt && p.compareAt > p.price).concat(products),
    8
  );
  const featuredProducts = getUniqueProducts(
    products.filter((p) => p.badge).concat(products),
    8
  );

  const displayedProducts =
    activeTab === "new"
      ? newProducts
      : activeTab === "bestselling"
        ? bestSelling
        : featuredProducts;

  return (
    <div className="space-y-4">
      {/* Hero Section */}
      <HeroSection />

      {/* Trust & Value Props Bar */}
      <TrustBar />

      {/* Infinite Brand Collaboration & Press Marquee */}
      <BrandMarquee />

      {/* Senior Square Design Feature Showcase */}
      <FeatureShowcase />

      {/* Our Trending Products Section with Filter Tabs */}
      <section className="container-page py-10 lg:py-14 select-none">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-border/60 pb-3 mb-8 gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-0.5">
              Curated Catalog
            </span>
            <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-foreground tracking-tight">
              Trending Products
            </h2>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-5 text-xs font-semibold">
            {[
              { id: "new", label: "New Products" },
              { id: "bestselling", label: "Best Selling" },
              { id: "featured", label: "Featured" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "pb-2 relative transition-colors cursor-pointer whitespace-nowrap",
                  activeTab === tab.id
                    ? "text-foreground font-bold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid gap-x-4 gap-y-8 grid-cols-2 lg:grid-cols-4">
          {!mounted || displayedProducts.length === 0
            ? Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border/60 bg-card p-3 sm:p-3.5 space-y-3 animate-pulse"
                >
                  <div className="aspect-[4/5] w-full rounded-lg bg-secondary/60" />
                  <div className="h-4 w-3/4 bg-secondary/80 rounded" />
                  <div className="h-3 w-1/2 bg-secondary/60 rounded" />
                  <div className="h-4 w-1/3 bg-secondary/80 rounded" />
                </div>
              ))
            : displayedProducts.map((p, idx) => (
                <ProductCard key={`${p.id}-${idx}`} product={p} onQuickView={setQuickView} />
              ))}
        </div>
      </section>

      {/* EDITORIAL BRAND STORY */}
      <section className="border-y border-border/60 bg-secondary/20 py-16 lg:py-20 select-none">
        <div className="container-page grid gap-10 lg:grid-cols-2 lg:items-center">
          {/* Left Canvas Frame */}
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border/60 bg-card group shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/category-essentials.jpg"
              alt="Stack of folded shirts"
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
            />
            <div className="absolute top-4 left-4 px-3 py-1 bg-background/90 backdrop-blur-md border border-border/60 text-[10px] font-bold uppercase tracking-wider text-foreground rounded-full">
              Phnom Penh Atelier
            </div>
          </div>

          {/* Right Copy Block */}
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              <Sparkles className="h-3.5 w-3.5 text-foreground" /> The Sahmlot Atelier
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight leading-tight">
              Made nearby, made well, made to last.
            </h2>

            <p className="max-w-lg text-muted-foreground text-xs sm:text-sm leading-relaxed">
              Every Sahmlot piece is cut and sewn in our Phnom Penh atelier. We work with regional mill partners
              to source natural fibers — Belgian linen, Cambodian-grown cotton, organic dyes — creating small,
              considered edits designed to wear in beautifully over time.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-card border border-border/60 rounded-xl p-3.5 flex items-center gap-3 shadow-2xs">
                <Shield className="h-4 w-4 text-foreground shrink-0" />
                <span className="font-semibold text-xs text-foreground">Quality Guarantee</span>
              </div>
              <div className="bg-card border border-border/60 rounded-xl p-3.5 flex items-center gap-3 shadow-2xs">
                <Leaf className="h-4 w-4 text-foreground shrink-0" />
                <span className="font-semibold text-xs text-foreground">100% Natural Fibers</span>
              </div>
              <div className="bg-card border border-border/60 rounded-xl p-3.5 flex items-center gap-3 shadow-2xs">
                <Package className="h-4 w-4 text-foreground shrink-0" />
                <span className="font-semibold text-xs text-foreground">In-House Atelier</span>
              </div>
              <div className="bg-card border border-border/60 rounded-xl p-3.5 flex items-center gap-3 shadow-2xs">
                <RotateCcw className="h-4 w-4 text-foreground shrink-0" />
                <span className="font-semibold text-xs text-foreground">30-Day Returns</span>
              </div>
            </div>

            <div className="pt-2">
              <Button asChild variant="default" className="rounded-full px-8 h-11 text-xs font-semibold uppercase tracking-wider bg-foreground text-background hover:opacity-90 shadow-2xs">
                <Link href="/about" className="inline-flex items-center gap-2">
                  Read Our Story <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Lookbook / Collection Slider */}
      <CollectionSlider collections={collections} autoplay={false} />

      {/* Top Categories Grid (Bottom Placement) */}
      <TopCategories />

      {/* Modals & Recently Viewed */}
      <QuickViewModal
        key={quickView?.id}
        product={quickView}
        onClose={() => setQuickView(null)}
      />
      <RecentlyViewed />
    </div>
  );
}
