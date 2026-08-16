"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AUTOPLAY_MS, getActiveSlides } from "@/data/heroSlides";

const HeroSection = () => {
  const slides = useMemo(() => getActiveSlides(), []);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchStart = useRef<number | null>(null);

  const go = (nextIndex: number) => {
    setIndex((nextIndex + slides.length) % slides.length);
  };

  const next = () => {
    go(index + 1);
  };

  const prev = () => {
    go(index - 1);
  };

  useEffect(() => {
    if (slides.length <= 1 || paused) return;

    timer.current = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, AUTOPLAY_MS);

    return () => {
      if (timer.current) {
        clearInterval(timer.current);
      }
    };
  }, [slides.length, paused]);

  const slide = slides[index];

  if (!slide) return null;

  return (
    <section
      className="container-page py-4 sm:py-6"
      aria-label="Featured promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStart.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStart.current === null) return;

        const distance =
          e.changedTouches[0].clientX - touchStart.current;

        if (Math.abs(distance) > 50) {
          if (distance < 0) {
            next();
          } else {
            prev();
          }
        }

        touchStart.current = null;
      }}
    >
      <div className="relative overflow-hidden border border-border bg-card">
        {/* Main Square Editorial Grid */}
        <div className="grid min-h-[560px] lg:grid-cols-2">
          {/* Left Content Panel */}
          <div className="relative flex flex-col justify-between border-b border-border p-6 sm:p-10 lg:border-b-0 lg:border-r lg:p-14">
            {/* Top Meta */}
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 border border-foreground bg-foreground px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-background">
                <Sparkles className="h-3 w-3" />
                {slide.badge || "Featured Edit"}
              </div>

              <span className="hidden text-[10px] font-mono uppercase tracking-widest text-muted-foreground sm:block">
                01 — Collection
              </span>
            </div>

            {/* Main Editorial Copy */}
            <div className="max-w-xl py-12 lg:py-0">
              <p className="mb-5 text-[10px] font-mono uppercase tracking-[0.25em] text-muted-foreground">
                Atelier Collection
              </p>

              <h1 className="font-serif text-4xl font-semibold leading-[0.95] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                {slide.headline}

                <span className="mt-2 block font-normal italic text-muted-foreground">
                  {slide.accent}
                </span>
              </h1>

              <p className="mt-7 max-w-md text-sm leading-7 text-muted-foreground">
                {slide.description}
              </p>

              {/* Material Information */}
              <div className="mt-6 flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-foreground">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />

                <span>
                  Organic cotton & fine weave linen
                </span>
              </div>

              {/* CTA Buttons */}
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  asChild
                  className="h-12 rounded-none bg-foreground px-7 text-[10px] font-bold uppercase tracking-[0.2em] text-background hover:bg-foreground/90"
                >
                  <Link href={slide.primaryCta.href}>
                    {slide.primaryCta.label}

                    <ArrowRight className="ml-3 h-4 w-4" />
                  </Link>
                </Button>

                {slide.secondaryCta && (
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-none border-border px-7 text-[10px] font-bold uppercase tracking-[0.2em]"
                  >
                    <Link href={slide.secondaryCta.href}>
                      {slide.secondaryCta.label}
                    </Link>
                  </Button>
                )}
              </div>
            </div>

            {/* Bottom Information + Controls */}
            <div className="flex items-end justify-between gap-6 border-t border-border pt-5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                Designed for everyday ritual
              </span>

              {slides.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous slide"
                    className="grid h-9 w-9 place-items-center border border-border transition hover:bg-secondary"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <span className="min-w-[72px] text-center text-[10px] font-mono font-bold tracking-widest">
                    {String(index + 1).padStart(2, "0")} /{" "}
                    {String(slides.length).padStart(2, "0")}
                  </span>

                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next slide"
                    className="grid h-9 w-9 place-items-center border border-border transition hover:bg-secondary"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Image Panel */}
          <div className="relative min-h-[360px] bg-secondary/30 lg:min-h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={slide.image}
              src={slide.image}
              alt={slide.headline}
              className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-1000 ease-out hover:scale-[1.03]"
            />

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />

            {/* Image Label */}
            <div className="absolute left-5 top-5 border border-white/30 bg-black/20 px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest text-white backdrop-blur-sm">
              Editorial / {String(index + 1).padStart(2, "0")}
            </div>

            {/* Product Callout */}
            {slide.callout && (
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 border border-white/30 bg-background/90 p-4 backdrop-blur-md">
                <div className="min-w-0">
                  <span className="block text-[9px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
                    {slide.callout.label}
                  </span>

                  <p className="mt-1 truncate text-xs font-bold uppercase tracking-wide">
                    {slide.callout.title}
                  </p>
                </div>

                <Link
                  href={slide.callout.href}
                  className="shrink-0 text-[10px] font-bold uppercase tracking-widest underline underline-offset-4"
                >
                  View Item
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Carousel Progress Indicator */}
        {slides.length > 1 && (
          <div className="absolute bottom-0 left-0 right-0 flex h-1">
            {slides.map((_, slideIndex) => (
              <button
                key={slideIndex}
                type="button"
                aria-label={`Go to slide ${slideIndex + 1}`}
                onClick={() => setIndex(slideIndex)}
                className={cn(
                  "h-full flex-1 transition-all duration-300",
                  slideIndex === index
                    ? "bg-foreground"
                    : "bg-border hover:bg-muted-foreground/40"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroSection;