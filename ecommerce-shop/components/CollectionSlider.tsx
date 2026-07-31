"use client";

import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

import "swiper/css";

type Collection = {
  id: string;
  title: string;
  subtitle?: string;
  tag?: string;
  image?: string;
};

type CollectionSliderProps = {
  collections: Collection[];
  autoplay?: boolean;
  autoplayDelay?: number;
};

export default function CollectionSlider({
  collections,
  autoplay = false,
  autoplayDelay = 5000,
}: CollectionSliderProps) {
  const swiperRef = useRef<SwiperType | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleMouseEnter = () => {
    if (autoplay && swiperRef.current?.autoplay) {
      swiperRef.current.autoplay.stop();
    }
  };

  const handleMouseLeave = () => {
    if (autoplay && swiperRef.current?.autoplay) {
      swiperRef.current.autoplay.start();
    }
  };

  return (
    <section className="w-full bg-background py-10 lg:py-14 select-none">
      {/* Header */}
      <div className="container-page mb-6 flex items-end justify-between border-b border-border/60 pb-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-0.5">
            Lookbook & Seasonal Edits
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-foreground tracking-tight">
            Discover Our Latest Edits
          </h2>
        </div>

        {/* Desktop Nav Controls */}
        <div className="hidden lg:flex items-center gap-1.5">
          <button
            onClick={() => swiperRef.current?.slidePrev()}
            className="h-8 w-8 rounded-full border border-border/80 bg-background hover:bg-secondary text-foreground flex items-center justify-center cursor-pointer transition shadow-2xs"
            aria-label="Previous collection"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => swiperRef.current?.slideNext()}
            className="h-8 w-8 rounded-full border border-border/80 bg-background hover:bg-secondary text-foreground flex items-center justify-center cursor-pointer transition shadow-2xs"
            aria-label="Next collection"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Slider Container */}
      <div
        className="relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Swiper
          modules={[Navigation, Autoplay]}
          spaceBetween={16}
          slidesPerView={1.15}
          centeredSlides={false}
          breakpoints={{
            480: { slidesPerView: 1.4, spaceBetween: 16 },
            640: { slidesPerView: 2.2, spaceBetween: 20 },
            1024: { slidesPerView: 3, spaceBetween: 20 },
            1280: { slidesPerView: 3.3, spaceBetween: 24 },
          }}
          loop={false}
          autoplay={
            autoplay
              ? { delay: autoplayDelay, disableOnInteraction: false }
              : false
          }
          onSwiper={(swiper) => (swiperRef.current = swiper)}
          onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
          className="select-none !px-4 sm:!px-6 lg:!px-8"
        >
          {collections.map((collection, i) => (
            <SwiperSlide key={collection.id}>
              <div className="group/card relative aspect-[3/4] rounded-2xl border border-border/60 overflow-hidden cursor-pointer bg-card shadow-xs">
                {/* Image or placeholder */}
                {collection.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={collection.image}
                    alt={collection.title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-105"
                    loading={i < 3 ? "eager" : "lazy"}
                  />
                ) : (
                  <div className="absolute inset-0 bg-secondary/80" />
                )}

                {/* Gradient Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/0 transition-opacity duration-300" />

                {/* Tag Badge */}
                {collection.tag && (
                  <div className="absolute top-3 left-3 bg-foreground text-background text-[9px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    {collection.tag}
                  </div>
                )}

                {/* Text Block */}
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  {collection.subtitle && (
                    <p className="text-[10px] uppercase tracking-wider text-white/80 font-medium mb-1">
                      {collection.subtitle}
                    </p>
                  )}
                  <h3 className="font-sans text-lg font-bold tracking-tight leading-snug mb-3">
                    {collection.title}
                  </h3>

                  {/* CTA */}
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/90 translate-y-1 opacity-0 transition-all duration-300 group-hover/card:translate-y-0 group-hover/card:opacity-100">
                    <span>Shop Lookbook</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Bottom Bar */}
      <div className="container-page mt-6 flex items-center justify-between">
        {/* Dots */}
        <div className="flex items-center gap-1.5">
          {collections.map((_, i) => (
            <button
              key={i}
              onClick={() => swiperRef.current?.slideTo(i)}
              className={`h-1.5 transition-all duration-300 rounded-full ${
                i === activeIndex
                  ? "w-6 bg-foreground"
                  : "w-2 bg-foreground/30 hover:bg-foreground/60"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        {/* Counter */}
        <p className="text-xs text-muted-foreground font-mono font-medium">
          0{activeIndex + 1} / 0{collections.length}
        </p>
      </div>
    </section>
  );
}
