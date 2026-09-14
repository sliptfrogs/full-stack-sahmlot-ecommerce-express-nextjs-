"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ShoppingBag, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  return (
    <div className="min-h-[75vh] w-full flex items-center justify-center py-16 px-4 bg-background">
      <div className="w-full max-w-xl border border-border bg-card p-8 sm:p-12 rounded-none space-y-8">
        {/* Header Bar */}
        <div className="border-b border-border pb-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Payment Status / Incomplete
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest border border-destructive/40 bg-destructive/5 text-destructive px-2.5 py-1">
              <AlertTriangle className="h-3 w-3" /> Canceled
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-foreground">
            Transaction Canceled
          </h1>
        </div>

        {/* Message */}
        <p className="text-xs text-muted-foreground leading-relaxed font-mono">
          Your Stripe payment session was canceled or expired. No charges were deducted from your payment card or account.
        </p>

        {/* Order Reference */}
        {orderId && (
          <div className="border border-border bg-secondary/20 p-4 text-xs font-mono flex items-center justify-between">
            <span className="text-muted-foreground uppercase tracking-wider text-[10px]">
              Pending Order Ref:
            </span>
            <span className="font-semibold text-foreground">#{orderId}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
          <Button
            asChild
            className="w-full sm:w-1/2 h-12 rounded-none text-xs font-mono uppercase tracking-widest bg-foreground text-background hover:bg-foreground/90 transition-colors"
          >
            <Link href="/checkout" className="flex items-center justify-center gap-2">
              <RotateCcw className="h-3.5 w-3.5" /> Return to Checkout
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="w-full sm:w-1/2 h-12 rounded-none text-xs font-mono uppercase tracking-widest border-border hover:bg-secondary transition-colors"
          >
            <Link href="/clothing" className="flex items-center justify-center gap-2">
              <ShoppingBag className="h-3.5 w-3.5" /> Browse Collection <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="border border-border bg-card p-8 rounded-none text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Verifying Payment Session…
            </span>
          </div>
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
