"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ShoppingBag, ArrowRight, Package, ShieldCheck, Sparkles, Receipt, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { api } from "@/lib/api";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("order_id");
  const { clear } = useCart();

  useEffect(() => {
    clear();
    api.get("/orders/checkouts").catch(() => {});
  }, [clear]);

  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center py-16 px-4 bg-background select-none font-sans antialiased">
      <div className="w-full max-w-xl bg-card border border-border/80 rounded-none p-6 sm:p-10 shadow-2xl space-y-8 animate-in fade-in zoom-in-95 duration-300">
        
        {/* ── Architectural Header Badge ── */}
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <div className="h-16 w-16 bg-foreground text-background border border-foreground flex items-center justify-center font-serif text-2xl font-bold rounded-none shadow-lg tracking-tighter">
              S
            </div>
            <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-emerald-500 text-slate-950 border border-background flex items-center justify-center rounded-none shadow">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold uppercase tracking-[0.2em] rounded-none">
              <ShieldCheck className="h-3 w-3" /> Transaction Verified
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-foreground uppercase tracking-tight">
              Payment Confirmed
            </h1>
            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
              Thank you for your order with Sahmlot Atelier. Your purchase has been authenticated and sent to our atelier for fulfillment.
            </p>
          </div>
        </div>

        {/* ── Order Status Stepper Card ── */}
        <div className="border border-border/80 bg-secondary/20 p-5 rounded-none space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3 text-xs">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              FULFILLMENT STATUS
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Order Confirmed
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center pt-1">
            <div className="space-y-1.5">
              <div className="h-1 bg-emerald-500 w-full" />
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-foreground block">
                1. CONFIRMED
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="h-1 bg-foreground/20 w-full animate-pulse" />
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-muted-foreground block">
                2. PACKING
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="h-1 bg-foreground/20 w-full" />
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-muted-foreground block">
                3. SHIPPED
              </span>
            </div>
            <div className="space-y-1.5">
              <div className="h-1 bg-foreground/20 w-full" />
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-muted-foreground block">
                4. DELIVERED
              </span>
            </div>
          </div>
        </div>

        {/* ── Session & Order Metadata Card ── */}
        <div className="border border-border/80 bg-secondary/30 p-4 rounded-none space-y-2 text-xs font-mono">
          {orderId && (
            <div className="flex items-center justify-between border-b border-border/40 pb-2">
              <span className="text-muted-foreground uppercase tracking-widest text-[10px]">ORDER ID:</span>
              <span className="font-bold text-foreground">#{orderId}</span>
            </div>
          )}
          {sessionId && (
            <div className="flex flex-col gap-1 pt-1">
              <span className="text-muted-foreground uppercase tracking-widest text-[10px]">STRIPE PAYMENT SESSION:</span>
              <span className="text-foreground truncate text-[11px] select-all bg-background px-2.5 py-1 border border-border/60">
                {sessionId}
              </span>
            </div>
          )}
        </div>

        {/* ── Action Buttons ── */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <Button
            asChild
            variant="outline"
            className="w-full sm:w-1/2 h-12 rounded-none text-xs font-bold uppercase tracking-widest border-border/80 hover:bg-secondary transition-all"
          >
            <Link href="/orders" className="flex items-center justify-center gap-2">
              <Receipt className="h-4 w-4" /> Order History
            </Link>
          </Button>

          <Button
            asChild
            className="w-full sm:w-1/2 h-12 rounded-none text-xs font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90 transition-all shadow-md"
          >
            <Link href="/shop" className="flex items-center justify-center gap-2">
              <ShoppingBag className="h-4 w-4" /> Continue Catalog <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-muted-foreground font-mono text-xs uppercase tracking-widest">Verifying Payment Confirmation…</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
