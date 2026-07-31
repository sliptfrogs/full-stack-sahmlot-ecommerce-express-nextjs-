"use client";

import { Loader2, Sparkles } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="min-h-[70vh] w-full flex flex-col items-center justify-center p-6 bg-background text-foreground select-none font-sans antialiased animate-in fade-in duration-200">
      {/* Top Animated Progress Indicator */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-secondary overflow-hidden">
        <div className="h-full bg-foreground w-1/2 animate-[pulse_1s_infinite_alternate]" />
      </div>

      <div className="flex flex-col items-center gap-6 max-w-sm text-center">
        {/* Square Architectural Logo Badge */}
        <div className="relative">
          <div className="h-16 w-16 bg-foreground text-background border border-foreground flex items-center justify-center font-serif text-2xl font-bold rounded-none shadow-xl tracking-tighter">
            S
          </div>
          <div className="absolute -bottom-1.5 -right-1.5 h-6 w-6 bg-secondary border border-border/80 flex items-center justify-center rounded-none text-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          </div>
        </div>

        {/* Text Copy */}
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary border border-border/80 text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-foreground rounded-none">
            <Sparkles className="h-3 w-3 text-amber-500" /> Sahmlot Atelier
          </div>
          <h2 className="font-serif text-lg font-bold uppercase tracking-wider text-foreground">
            Loading Catalog Content
          </h2>
          <p className="text-xs text-muted-foreground font-mono uppercase tracking-widest text-[10px]">
            Architectural Precision • Syncing Storefront
          </p>
        </div>
      </div>
    </div>
  );
}
