"use client";

import { ShieldCheck, Leaf, Truck, RotateCcw } from "lucide-react";

const trustItems = [
  {
    num: "01",
    icon: ShieldCheck,
    title: "Atelier Craftsmanship",
    description: "Small-batch production in Phnom Penh using artisan techniques.",
  },
  {
    num: "02",
    icon: Leaf,
    title: "Sustainable Fibers",
    description: "Belgian linen & organic cotton sourced with full traceability.",
  },
  {
    num: "03",
    icon: Truck,
    title: "Express Delivery",
    description: "Fast global shipping with free delivery on orders over $100.",
  },
  {
    num: "04",
    icon: RotateCcw,
    title: "Effortless Returns",
    description: "30-day hassle-free return policy with complimentary exchanges.",
  },
];

export default function TrustBar() {
  return (
    <section className="container-page py-6 select-none">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {trustItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.num}
              className="bg-card border border-border/60 rounded-xl p-5 flex flex-col justify-between space-y-3 transition-all hover:border-border hover:shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  {item.num}
                </span>
                <div className="h-8 w-8 rounded-full bg-secondary/60 flex items-center justify-center text-foreground">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="space-y-1">
                <h4 className="font-sans text-xs font-bold text-foreground uppercase tracking-wide">
                  {item.title}
                </h4>
                <p className="text-[11px] text-muted-foreground leading-normal">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
