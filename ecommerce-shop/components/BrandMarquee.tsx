"use client";

import { useState, useEffect, useMemo } from "react";
import { cn } from "@/lib/utils";
import { BASE_URL } from "@/lib/api";

export interface MarqueeBrand {
  name: string;
  category?: string;
  logo: string;
}

// Fallback clothing & apparel brand logo images
export const rowOneBrands: MarqueeBrand[] = [
  {
    name: "Nike",
    category: "Sportswear",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/nike.svg",
  },
  {
    name: "Adidas",
    category: "Athletic Wear",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/adidas.svg",
  },
  {
    name: "Gucci",
    category: "Luxury Fashion",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/gucci.svg",
  },
  {
    name: "Zara",
    category: "Contemporary",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/zara.svg",
  },
  {
    name: "Puma",
    category: "Performance Apparel",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/puma.svg",
  },
  {
    name: "Calvin Klein",
    category: "Designer Essentials",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/calvinklein.svg",
  },
  {
    name: "Tommy Hilfiger",
    category: "Heritage Wear",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/tommyhilfiger.svg",
  },
  {
    name: "Levi's",
    category: "Denim & Casuals",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/levis.svg",
  },
];

export const rowTwoBrands: MarqueeBrand[] = [
  {
    name: "Louis Vuitton",
    category: "High Atelier",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/louisvuitton.svg",
  },
  {
    name: "Balenciaga",
    category: "Luxury Streetwear",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/balenciaga.svg",
  },
  {
    name: "Uniqlo",
    category: "Minimalist Essentials",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/uniqlo.svg",
  },
  {
    name: "Under Armour",
    category: "Active Performance",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/underarmour.svg",
  },
  {
    name: "Prada",
    category: "Haute Couture",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/prada.svg",
  },
  {
    name: "Supreme",
    category: "Street Culture",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/supreme.svg",
  },
  {
    name: "Ralph Lauren",
    category: "Tailored Classics",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/ralphlauren.svg",
  },
  {
    name: "Fila",
    category: "Retro Sportswear",
    logo: "https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/fila.svg",
  },
];

export default function BrandMarquee() {
  const [hoveredBrand, setHoveredBrand] = useState<string | null>(null);
  const [row1, setRow1] = useState<MarqueeBrand[]>(rowOneBrands);
  const [row2, setRow2] = useState<MarqueeBrand[]>(rowTwoBrands);

  // Fetch API live brands
  useEffect(() => {
    async function fetchLiveBrands() {
      try {
        const res = await fetch(`${BASE_URL}/collab-brands`);
        if (!res.ok) return;
        const json = await res.json();
        if (json.data && Array.isArray(json.data) && json.data.length > 0) {
          const activeBrands: MarqueeBrand[] = json.data
            .filter((b: any) => b.is_active !== false)
            .map((b: any) => ({
              name: b.name,
              category: b.category || "Apparel",
              logo: b.logo_url,
            }));

          if (activeBrands.length >= 4) {
            const mid = Math.ceil(activeBrands.length / 2);
            setRow1(activeBrands.slice(0, mid));
            setRow2(activeBrands.slice(mid));
          } else if (activeBrands.length > 0) {
            setRow1(activeBrands);
            setRow2(activeBrands);
          }
        }
      } catch (err) {
        console.error("Using fallback marquee brands:", err);
      }
    }
    fetchLiveBrands();
  }, []);

  // Quadruple lists for a continuous seamless 100% infinite marquee loop
  const listOne = useMemo(() => [...row1, ...row1, ...row1, ...row1], [row1]);
  const listTwo = useMemo(() => [...row2, ...row2, ...row2, ...row2], [row2]);

  return (
    <section className="relative w-full py-8 lg:py-10 bg-background border-y border-border/60 overflow-hidden select-none">
      {/* Seamless Edge Gradient Vignettes */}
      <div className="absolute left-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-r from-background via-background/80 to-transparent z-20 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-l from-background via-background/80 to-transparent z-20 pointer-events-none" />

      <div className="container-page mb-5 text-center">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Featured Apparel Collaborations & Brand Partners
        </span>
      </div>

      <div className="space-y-6">
        {/* Row 1: Leftward Infinite Marquee */}
        <div className="w-full overflow-hidden">
          <div className="animate-marquee-slow flex items-center gap-14 sm:gap-20">
            {listOne.map((item, idx) => {
              const isHovered = hoveredBrand === `row1-${idx}-${item.name}`;
              return (
                <div
                  key={`r1-${idx}`}
                  onMouseEnter={() => setHoveredBrand(`row1-${idx}-${item.name}`)}
                  onMouseLeave={() => setHoveredBrand(null)}
                  className="relative group cursor-pointer shrink-0 py-2 px-3 transition-opacity duration-300"
                >
                  {/* Tooltip Popup on Hover */}
                  {isHovered && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[10px] font-semibold tracking-wide shadow-md z-30 whitespace-nowrap animate-in fade-in zoom-in-95">
                      {item.name} • <span className="opacity-75">{item.category}</span>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 dark:bg-slate-100 rotate-45" />
                    </div>
                  )}

                  {/* Real Image Brand Logo (Low opacity default, 100% opacity on hover without scale expansion) */}
                  <div className="flex items-center justify-center h-8 sm:h-10 w-20 sm:w-24">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.logo}
                      alt={item.name}
                      loading="lazy"
                      className={cn(
                        "h-6 sm:h-8 max-w-full object-contain transition-opacity duration-300 dark:invert",
                        isHovered
                          ? "opacity-100 filter-none"
                          : "opacity-40 grayscale hover:opacity-100"
                      )}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Row 2: Rightward Infinite Marquee */}
        <div className="w-full overflow-hidden">
          <div className="animate-marquee-slow-reverse flex items-center gap-14 sm:gap-20">
            {listTwo.map((item, idx) => {
              const isHovered = hoveredBrand === `row2-${idx}-${item.name}`;
              return (
                <div
                  key={`r2-${idx}`}
                  onMouseEnter={() => setHoveredBrand(`row2-${idx}-${item.name}`)}
                  onMouseLeave={() => setHoveredBrand(null)}
                  className="relative group cursor-pointer shrink-0 py-2 px-3 transition-opacity duration-300"
                >
                  {/* Tooltip Popup on Hover */}
                  {isHovered && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[10px] font-semibold tracking-wide shadow-md z-30 whitespace-nowrap animate-in fade-in zoom-in-95">
                      {item.name} • <span className="opacity-75">{item.category}</span>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 dark:bg-slate-100 rotate-45" />
                    </div>
                  )}

                  {/* Real Image Brand Logo (Low opacity default, 100% opacity on hover without scale expansion) */}
                  <div className="flex items-center justify-center h-8 sm:h-10 w-20 sm:w-24">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.logo}
                      alt={item.name}
                      loading="lazy"
                      className={cn(
                        "h-6 sm:h-8 max-w-full object-contain transition-opacity duration-300 dark:invert",
                        isHovered
                          ? "opacity-100 filter-none"
                          : "opacity-40 grayscale hover:opacity-100"
                      )}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
