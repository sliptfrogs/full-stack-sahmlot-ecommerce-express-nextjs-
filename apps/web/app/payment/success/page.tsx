"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Printer,
  ArrowRight,
  Package,
  MapPin,
  CreditCard,
  Phone,
  Mail,
  ShoppingBag,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useOrder } from "@/hooks/useOrders";
import { usePaymentStatus } from "@/hooks/usePayment";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const queryOrderId = searchParams.get("order_id") || searchParams.get("orderId");
  const { clear } = useCart();

  const [resolvedOrderId, setResolvedOrderId] = useState<string | null>(queryOrderId);

  // Clear shopping cart upon arrival
  useEffect(() => {
    clear();
  }, [clear]);

  // Attempt to recover orderId from sessionStorage if not in query params
  useEffect(() => {
    if (!resolvedOrderId && typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem("last_order_id");
        if (stored) {
          setResolvedOrderId(stored);
        }
      } catch {
        // ignore
      }
    }
  }, [resolvedOrderId]);

  // Fetch real order and live payment status
  const { data: order, isLoading: orderLoading } = useOrder(resolvedOrderId);
  const { data: paymentStatus } = usePaymentStatus(resolvedOrderId);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const isVerifiedPaid =
    paymentStatus?.paymentStatus === "PAID" ||
    order?.payment?.status === "PAID" ||
    order?.status === "PAID" ||
    order?.status === "PROCESSING";

  const totalAmount = order?.total_amount ? parseFloat(order.total_amount) : null;
  const subtotalAmount = order?.subtotal_amount ? parseFloat(order.subtotal_amount) : totalAmount;
  const deliveryFee = totalAmount && subtotalAmount ? Math.max(0, totalAmount - subtotalAmount) : 0;

  return (
    <div className="min-h-[85vh] w-full py-10 sm:py-16 px-4 bg-background">
      <div className="w-full max-w-4xl mx-auto space-y-8">

        {/* ── Top Architectural Bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="border border-border bg-card p-6 sm:p-8 rounded-none"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground block">
                Official Transaction Receipt / Cambodia Domestic
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl text-foreground">
                Payment Confirmed
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 border border-border bg-secondary/30 px-3.5 py-2 text-xs font-mono">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span className="uppercase tracking-wider font-semibold">
                  {isVerifiedPaid ? "Stripe Verified" : "Payment Confirmed"}
                </span>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="hidden sm:inline-flex items-center gap-2 border border-border bg-background hover:bg-secondary/40 px-3.5 py-2 text-xs font-mono uppercase tracking-wider text-foreground cursor-pointer transition-colors"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>

          {/* Metadata Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 text-xs font-mono">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-0.5">
                Order Number
              </span>
              <span className="font-semibold text-foreground">
                {resolvedOrderId ? `#${resolvedOrderId}` : "Recorded"}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-0.5">
                Payment Gateway
              </span>
              <span className="text-foreground">Stripe / Card</span>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-0.5">
                Shipping Region
              </span>
              <span className="text-foreground">Cambodia (KH)</span>
            </div>

            <div>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-0.5">
                Order Status
              </span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400 uppercase">
                {order?.status || "Confirmed"}
              </span>
            </div>
          </div>
        </motion.div>

        {/* ── Main Dynamic Receipt Grid ── */}
        {orderLoading ? (
          <div className="border border-border bg-secondary/15 p-12 text-center space-y-3 rounded-none">
            <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
              Retrieving Order Manifest Details…
            </p>
          </div>
        ) : order ? (
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            {/* Left Column: Delivery & Payment Details */}
            <div className="space-y-6">
              {/* Delivery Specification */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
                className="border border-border bg-card p-6 rounded-none space-y-4"
              >
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h2 className="text-xs font-mono uppercase tracking-widest font-semibold text-foreground flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" /> 01 / Delivery Destination
                  </h2>
                  <span className="text-[10px] font-mono uppercase text-muted-foreground">Door-to-door</span>
                </div>

                <div className="space-y-2 text-xs">
                  <p className="font-medium text-foreground text-sm">
                    {order.shipping_first_name} {order.shipping_last_name}
                  </p>
                  <p className="text-muted-foreground leading-relaxed">
                    {order.shipping_address}
                  </p>
                  <p className="text-muted-foreground">
                    {[order.shipping_city, order.shipping_country === "KH" ? "Cambodia" : order.shipping_country]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>

                {/* Contact for Local Courier */}
                <div className="border-t border-border/60 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  {order.phone && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-3.5 w-3.5 text-foreground shrink-0" />
                      <span>{order.phone}</span>
                    </div>
                  )}
                  {order.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-3.5 w-3.5 text-foreground shrink-0" />
                      <span className="truncate">{order.email}</span>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Payment & Security Specification */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
                className="border border-border bg-card p-6 rounded-none space-y-4"
              >
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h2 className="text-xs font-mono uppercase tracking-widest font-semibold text-foreground flex items-center gap-2">
                    <CreditCard className="h-3.5 w-3.5" /> 02 / Payment Authentication
                  </h2>
                  <span className="text-[10px] font-mono uppercase text-muted-foreground">Stripe Verified</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground uppercase tracking-wider text-[10px]">Gateway</span>
                    <span className="text-foreground">Stripe Checkout</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/40">
                    <span className="text-muted-foreground uppercase tracking-wider text-[10px]">Currency</span>
                    <span className="text-foreground uppercase">USD ($)</span>
                  </div>
                  {(sessionId || order.payment?.stripe_session_id) && (
                    <div className="pt-1">
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground block mb-1">
                        Session Reference
                      </span>
                      <span className="block text-[11px] text-muted-foreground bg-secondary/30 px-2.5 py-1.5 border border-border break-all select-all font-mono">
                        {sessionId || order.payment?.stripe_session_id}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Right Column: Itemized Manifest & Totals */}
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
                className="border border-border bg-secondary/20 p-6 rounded-none space-y-4"
              >
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h2 className="text-xs font-mono uppercase tracking-widest font-semibold text-foreground flex items-center gap-2">
                    <Package className="h-3.5 w-3.5" /> 03 / Order Manifest
                  </h2>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">
                    {order.items?.length || 0} Line Items
                  </span>
                </div>

                {/* Items List */}
                <div className="divide-y divide-border/40 max-h-[320px] overflow-y-auto pr-1">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item, idx) => (
                      <div key={idx} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                        <div className="h-16 w-14 border border-border bg-secondary/60 shrink-0 overflow-hidden rounded-none">
                          {item.product?.thumbnail_url ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.product.thumbnail_url}
                              alt={item.product?.title || "Product"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <Package className="h-5 w-5 text-muted-foreground/50" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 text-xs">
                          <p className="font-medium text-foreground truncate">
                            {item.product?.title || `Product #${item.product_id}`}
                          </p>
                          <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                            Qty: {item.quantity} × ${parseFloat(item.price).toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right text-xs font-mono font-medium text-foreground">
                          ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground py-2 font-mono">
                      Manifest details attached to order record.
                    </p>
                  )}
                </div>

                {/* Financial Summary */}
                <div className="border-t border-border pt-4 space-y-2 text-xs font-mono">
                  {subtotalAmount !== null && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${subtotalAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Courier (Cambodia)</span>
                    <span>{deliveryFee === 0 ? "Free" : `$${deliveryFee.toFixed(2)}`}</span>
                  </div>
                  {totalAmount !== null && (
                    <div className="flex justify-between border-t border-border pt-3 font-semibold text-sm">
                      <span className="text-foreground">Total Paid</span>
                      <span className="text-base">${totalAmount.toFixed(2)}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        ) : (
          /* Fallback when order query is empty */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
            className="border border-border bg-card p-8 rounded-none text-center space-y-4"
          >
            <p className="text-xs text-muted-foreground font-mono leading-relaxed max-w-md mx-auto">
              Your payment session has been confirmed by Stripe. You can review full fulfillment progress and courier updates in your Order History.
            </p>
            {sessionId && (
              <p className="text-[11px] font-mono text-muted-foreground select-all bg-secondary/30 px-3 py-2 border border-border inline-block">
                Session Ref: {sessionId}
              </p>
            )}
          </motion.div>
        )}

        {/* ── Action Buttons Footer (Square Design) ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4, ease: "easeOut" }}
          className="flex flex-col sm:flex-row items-center gap-4 pt-2"
        >
          {resolvedOrderId && (
            <Button
              asChild
              variant="outline"
              className="w-full sm:w-1/2 h-12 rounded-none text-xs font-mono uppercase tracking-widest border-border hover:bg-secondary transition-colors"
            >
              <Link href={`/orders/${resolvedOrderId}`} className="flex items-center justify-center gap-2">
                <Package className="h-4 w-4" /> View Order #{resolvedOrderId}
              </Link>
            </Button>
          )}

          <Button
            asChild
            className={`w-full ${
              resolvedOrderId ? "sm:w-1/2" : "sm:w-full"
            } h-12 rounded-none text-xs font-mono uppercase tracking-widest bg-foreground text-background hover:bg-foreground/90 transition-colors`}
          >
            <Link href="/clothing" className="flex items-center justify-center gap-2">
              <ShoppingBag className="h-4 w-4" /> Continue Shopping <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>

      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="border border-border bg-card p-8 rounded-none text-center space-y-2">
            <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground block">
              Authenticating Payment Confirmation…
            </span>
          </div>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
