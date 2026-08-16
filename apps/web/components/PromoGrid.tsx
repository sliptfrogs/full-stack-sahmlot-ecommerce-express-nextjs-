"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const promoCards = [
  {
    badge: "SAVINGS",
    title: "Sahmlot Atelier Edit. Love The Craft.",
    price: "From $49.00",
    cta: "Shop Now",
    ctaType: "button",
    image:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&auto=format",
    href: "/clothing/women",
    bg: "bg-gradient-to-br from-[#f8f7f4] to-[#f2f0ea] dark:from-slate-900/80 dark:to-slate-900/40",
  },
  {
    badge: "15% OFF",
    title: "Linen Essentials. Breathable Weave.",
    price: "From $39.00",
    cta: "Explore",
    ctaType: "link",
    image:
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&auto=format",
    href: "/clothing/men",
    bg: "bg-gradient-to-br from-[#f7f3f3] to-[#f1ecec] dark:from-slate-900/80 dark:to-slate-900/40",
  },
  {
    badge: "ESSENTIALS",
    title: "Five Core Colors. Organic Cotton.",
    price: "From $29.00",
    cta: "Shop Now",
    ctaType: "button",
    image:
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format",
    href: "/clothing/men/t-shirts",
    bg: "bg-gradient-to-br from-[#f3f5f8] to-[#eceef2] dark:from-slate-900/80 dark:to-slate-900/40",
  },
  {
    badge: "BESTSELLER",
    title: "Heavyweight Hoodies & Outerwear.",
    price: "From $89.00",
    cta: "Explore",
    ctaType: "link",
    image:
      "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600&auto=format",
    href: "/clothing/men?sort=popular",
    bg: "bg-gradient-to-br from-[#f4f5f7] to-[#eceef2] dark:from-slate-900/80 dark:to-slate-900/40",
  },
  {
    badge: "25% OFF",
    title: "Minimalist Leather Footwear Series.",
    price: "From $149.00",
    cta: "Shop Now",
    ctaType: "button",
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format",
    href: "/clothing/men",
    bg: "bg-gradient-to-br from-[#f2f5f7] to-[#eaf0f3] dark:from-slate-900/80 dark:to-slate-900/40",
  },
  {
    badge: "NEW DROP",
    title: "Signature Outerwear & Jackets.",
    price: "From $199.00",
    cta: "Explore",
    ctaType: "link",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&auto=format",
    href: "/clothing/women?badge=New",
    bg: "bg-gradient-to-br from-[#f3f2f7] to-[#ecebf2] dark:from-slate-900/80 dark:to-slate-900/40",
  },
];

const PromoGrid = () => {
  return (
    <section className="container-page py-6 select-none">
      <div className="flex items-center justify-between mb-4 border-b border-border/60 pb-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Curated Edits & Promotions
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {promoCards.map((card, i) => (
          <div
            key={i}
            className={`relative overflow-hidden rounded-xl p-5 flex flex-row items-center justify-between min-h-[185px] border border-border/60 transition-all duration-300 hover:border-border hover:shadow-xs group ${card.bg}`}
          >
            {/* Left Content */}
            <div className="flex-1 pr-4 space-y-2.5 z-10">
              <span className="inline-block px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-background/90 text-foreground rounded-full border border-border/60 shadow-2xs">
                {card.badge}
              </span>
              <h3 className="font-sans text-xs sm:text-sm font-semibold text-foreground tracking-tight leading-snug line-clamp-2">
                {card.title}
              </h3>
              <p className="text-xs font-semibold text-muted-foreground">
                {card.price}
              </p>

              <div className="pt-1">
                {card.ctaType === "button" ? (
                  <Button
                    asChild
                    size="sm"
                    className="rounded-full bg-foreground text-background hover:opacity-90 font-semibold px-4 text-xs h-8 cursor-pointer shadow-2xs"
                  >
                    <Link href={card.href}>{card.cta}</Link>
                  </Button>
                ) : (
                  <Link
                    href={card.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:opacity-80 transition-opacity"
                  >
                    {card.cta} <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>

            {/* Right Product Image */}
            <div className="relative h-28 w-24 rounded-lg overflow-hidden shrink-0 border border-border/40 bg-secondary/30 shadow-2xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={card.image}
                alt={card.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PromoGrid;
