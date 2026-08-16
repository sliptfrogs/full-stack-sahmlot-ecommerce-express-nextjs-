"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ShoppingCart, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  return (
    <div className="container max-w-xl mx-auto py-20 px-4 text-center">
      <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 mb-6 animate-in zoom-in duration-300">
        <AlertTriangle className="h-10 w-10" />
      </div>

      <span className="px-3.5 py-1 text-xs font-semibold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-full mb-3 inline-block">
        Payment Canceled
      </span>

      <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
        Payment Was Not Completed
      </h1>

      <p className="mt-3 text-muted-foreground text-sm leading-relaxed max-w-md mx-auto">
        Your Stripe checkout session was canceled or timed out. No charges were made to your account.
      </p>

      {orderId && (
        <div className="mt-6 p-4 rounded-xl border border-border bg-secondary/40 text-center text-xs font-mono">
          <span className="text-muted-foreground">Reference Order ID: </span>
          <span className="text-foreground font-bold font-mono">#{orderId}</span>
        </div>
      )}

      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link href="/checkout" className="w-full sm:w-auto">
          <Button className="w-full rounded-xl bg-primary text-primary-foreground flex items-center gap-2">
            <RefreshCcw className="h-4 w-4" /> Try Checkout Again
          </Button>
        </Link>
        <Link href="/shop" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full rounded-xl flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" /> Return to Shop
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-muted-foreground">Loading payment status...</div>}>
      <PaymentCancelContent />
    </Suspense>
  );
}
