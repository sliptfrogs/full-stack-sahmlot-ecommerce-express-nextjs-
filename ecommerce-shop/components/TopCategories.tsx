"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface CategoryCardData {
  id: string;
  title: string;
  subtitle: string;
  count: string;
  badge?: string;
  image: string;
  href: string;
  featured?: boolean;
}

const categories: CategoryCardData[] = [
  {
    id: "men",
    title: "Men's Collection",
    subtitle: "Tailored fits & natural linen fibers",
    count: "24 Items",
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=900&auto=format",
    href: "/clothing/men",
    featured: true,
  },
  {
    id: "women",
    title: "Women's Collection",
    subtitle: "Effortless silhouettes & resort edit",
    count: "18 Items",
    image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=900&auto=format",
    href: "/clothing/women",
    featured: true,
  },
  {
    id: "tops",
    title: "Shirts & Tops",
    subtitle: "Classic oxford, linen & knits",
    count: "32 Items",
    image: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format",
    href: "/clothing/tops",
  },
  {
    id: "essentials",
    title: "Daily Essentials",
    subtitle: "Timeless core wardrobe staples",
    count: "20 Items",
    image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&auto=format",
    href: "/clothing/essentials",
  },
  {
    id: "new",
    title: "New Arrivals",
    subtitle: "Fresh seasonal drops atelier cut",
    count: "15 Items",
    badge: "Just Dropped",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format",
    href: "/clothing/new",
  },
  {
    id: "bestsellers",
    title: "Bestsellers",
    subtitle: "Most popular artisan picks",
    count: "28 Items",
    badge: "Hot Edit",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&auto=format",
    href: "/clothing/bestsellers",
  },
];

const TopCategories = () => {
  return (
    <section className="w-full py-16 lg:py-24 select-none bg-background">
      <div className="container-page space-y-10">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/50 pb-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground block">
              Curated Catalog
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight leading-tight">
              Shop by Category
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Explore our handcrafted edits — designed with natural Cambodian cotton and Belgian linen.
            </p>
          </div>

          <Link
            href="/clothing"
            className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground hover:opacity-75 transition-all self-start md:self-auto"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Dynamic Editorial Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={cat.href}
              className={`group relative overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs transition-all duration-500 hover:shadow-md hover:border-foreground/40 flex flex-col justify-end ${
                cat.featured ? "aspect-[4/5] sm:aspect-[4/5]" : "aspect-[4/5] lg:aspect-[4/4.5]"
              }`}
            >
              {/* Background Photography */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image}
                alt={cat.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Gradient Gradient Mask */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-opacity duration-300 group-hover:opacity-90" />

              {/* Badge tag if present */}
              {cat.badge && (
                <div className="absolute top-4 left-4 z-10">
                  <span className="px-3 py-1 bg-background/90 backdrop-blur-md text-foreground border border-border/60 rounded-full text-[10px] font-semibold uppercase tracking-wider shadow-xs">
                    {cat.badge}
                  </span>
                </div>
              )}

              {/* Glassmorphism Info Overlay Card */}
              <div className="relative z-10 p-5 sm:p-6 text-white space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-medium uppercase tracking-widest text-white/75">
                    {cat.count}
                  </span>
                  <div className="h-8 w-8 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 transform translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>

                <div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-white tracking-tight drop-shadow-xs">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-white/80 mt-1 line-clamp-1">
                    {cat.subtitle}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopCategories;
