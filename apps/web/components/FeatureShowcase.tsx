"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface FeatureCard {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
  href: string;
}

const features: FeatureCard[] = [
  {
    id: "resort-linen",
    tag: "RESORT '25",
    title: "Linen Capsule",
    subtitle: "Breathable Belgian weave tailored for warm days.",
    image:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&auto=format",
    href: "/clothing/men",
  },
  {
    id: "organic-cotton",
    tag: "ATELIER EDIT",
    title: "Heavyweight Cotton",
    subtitle: "Organic 240GSM cotton tees with relaxed fits.",
    image:
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format",
    href: "/clothing/men/t-shirts",
  },
  {
    id: "heritage-knit",
    tag: "LIMITED DROP",
    title: "Heritage Knits",
    subtitle: "Crafted in small edits in our Phnom Penh atelier.",
    image:
      "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format",
    href: "/clothing/women/tops",
  },
  {
    id: "monochrome-edit",
    tag: "STAPLES",
    title: "Daily Palette",
    subtitle: "Timeless monochrome silhouettes for daily wear.",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&auto=format",
    href: "/clothing/men?badge=New",
  },
];

const FeatureShowcase = () => {
  return (
    <section className="container-page py-12 lg:py-16 select-none">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/50 pb-5 mb-8">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground block mb-1">
            Featured Collections
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-foreground tracking-tight">
            Curated Capsule Edits
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-muted-foreground max-w-sm leading-relaxed">
          Explore limited-run releases, thoughtfully designed and crafted from
          natural fibers.
        </p>
      </div>

      {/* 4-Column Square Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {features.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group relative overflow-hidden rounded-2xl aspect-square border border-border/60 bg-card shadow-xs transition-all duration-500 hover:shadow-md hover:border-foreground/40 flex flex-col justify-between p-5 sm:p-6"
          >
            {/* Background Image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 transition-opacity duration-300 group-hover:opacity-95" />

            {/* Top Badge Tag */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center px-3 py-1 bg-background/90 backdrop-blur-md text-foreground border border-border/60 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-xs">
                {item.tag}
              </span>
            </div>

            {/* Bottom Content Info Block */}
            <div className="relative z-10 space-y-1.5 text-white">
              <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-tight drop-shadow-xs group-hover:text-amber-200 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">
                {item.subtitle}
              </p>

              <div className="pt-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white group-hover:translate-x-1 transition-transform">
                <span>Explore Capsule</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default FeatureShowcase;
