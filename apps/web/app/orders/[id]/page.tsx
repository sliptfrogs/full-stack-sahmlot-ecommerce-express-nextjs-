"use client";

import { use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingBag,
  Package,
  Truck,
  Printer,
  MapPin,
  Mail,
  CreditCard,
  HelpCircle,
  Loader2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useOrder } from "@/hooks/useOrders";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: orderId } = use(params);
  const { data: order, isLoading, isError } = useOrder(orderId);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  if (isLoading) {
    return (
      <div className="container-page py-28 flex flex-col items-center justify-center min-h-[50vh] gap-3 select-none">
        <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
        <p className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground">FETCHING ORDER #{orderId}…</p>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="container-page py-24 max-w-sm text-center mx-auto space-y-4 select-none">
        <div className="h-14 w-14 rounded-none bg-secondary/80 border border-border/80 flex items-center justify-center mx-auto text-foreground">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-serif text-2xl font-extrabold uppercase text-foreground tracking-tight">ORDER NOT FOUND</h1>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            We couldn't retrieve details for order #{orderId}. It may not exist or belong to another account.
          </p>
        </div>
        <Button asChild className="rounded-none h-11 text-xs font-bold uppercase tracking-widest px-8 bg-foreground text-background hover:opacity-90">
          <Link href="/orders">Back To Order History</Link>
        </Button>
      </div>
    );
  }

  const statusLower = (order.status || "pending").toLowerCase();
  const isDelivered = statusLower === "delivered" || statusLower === "completed";
  const isCancelled = statusLower === "cancelled" || statusLower === "failed";

  const totalAmount = parseFloat(order.total_amount) || 0;
  const subtotalAmount = parseFloat(order.subtotal_amount) || totalAmount;
  const discountAmount = parseFloat(order.discount_amount || "0") || 0;

  const STEPS = [
    { code: "01", title: "ORDER PLACED", desc: "CONFIRMED", active: true },
    { code: "02", title: "PROCESSING", desc: "PAYMENT VERIFIED", active: statusLower !== "pending" && !isCancelled },
    { code: "03", title: "IN TRANSIT", desc: "EXPRESS CARRIER", active: statusLower === "shipped" || isDelivered },
    { code: "04", title: "DELIVERED", desc: "HANDED OVER", active: isDelivered },
  ];

  return (
    <div className="bg-background min-h-screen pb-24 pt-8 select-none">
      <div className="container-page space-y-7 max-w-4xl mx-auto px-4 sm:px-6">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/80 pb-5">
          <div>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground mb-2 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> BACK TO ORDERS
            </Link>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-foreground uppercase tracking-tight">
                Order #{order.id}
              </h1>
              <span
                className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest border shadow-2xs",
                  isDelivered
                    ? "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                    : isCancelled
                    ? "bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800"
                    : "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800"
                )}
              >
                {order.status || "PENDING"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="rounded-full h-9 text-xs font-bold uppercase tracking-widest border-border/80 hover:bg-secondary gap-2 cursor-pointer shadow-2xs px-5"
            >
              <Printer className="h-4 w-4" /> Print Receipt
            </Button>
          </div>
        </div>

        {/* Square Fulfillment Timeline Stepper Banner */}
        <div className="bg-card border border-border/80 rounded-none p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Truck className="h-4 w-4 text-foreground" /> 01 / FULFILLMENT TIMELINE
            </span>
            <span className="text-xs font-mono font-bold text-foreground">
              EST. DELIVERY: 3-5 BUSINESS DAYS
            </span>
          </div>

          {/* Stepper */}
          <div className="grid grid-cols-4 gap-4 pt-1 max-w-2xl mx-auto w-full text-center">
            {[
              { title: "Order Placed", desc: "Confirmed", active: true },
              { title: "Processing", desc: "Payment Received", active: statusLower !== "pending" && !isCancelled },
              { title: "In Transit", desc: "Express Carrier", active: statusLower === "shipped" || isDelivered },
              { title: "Delivered", desc: "Signed & Received", active: isDelivered },
            ].map((step, idx) => (
              <div key={idx} className="space-y-2 flex flex-col items-center justify-center">
                <div
                  className={cn(
                    "h-1.5 w-full rounded-full transition-all",
                    step.active ? "bg-foreground" : "bg-secondary"
                  )}
                />
                <div className="text-center">
                  <h4
                    className={cn(
                      "text-xs font-bold uppercase tracking-wide leading-tight",
                      step.active ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {step.title}
                  </h4>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2-Column Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Itemized List & Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Items Table */}
            <div className="bg-card border border-border/80 rounded-none overflow-hidden">
              <div className="p-4 border-b border-border/80 bg-secondary/30 flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Package className="h-4 w-4 text-foreground" /> 02 / ITEMS ORDERED ({order.items?.length || 0})
                </span>
              </div>

              <div className="divide-y divide-border/60 p-4">
                {(order.items || []).map((item, idx) => (
                  <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="h-12 w-12 rounded-none border border-border/80 bg-secondary/30 overflow-hidden shrink-0">
                        {item.product?.thumbnail_url ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={item.product.thumbnail_url}
                            alt={item.product.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                            <Package className="h-4 w-4 opacity-50" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 text-xs">
                        <h4 className="font-bold text-foreground uppercase tracking-tight truncate leading-tight">
                          {item.product?.title || `Product #${item.product_id}`}
                        </h4>
                        <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
                          QTY {item.quantity} · ${parseFloat(item.price).toFixed(2)} EA
                        </p>
                      </div>
                    </div>

                    <span className="font-mono font-bold text-xs text-foreground shrink-0">
                      ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Summary */}
            <div className="bg-card border border-border/80 rounded-none p-5 space-y-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2 border-b border-border/60 pb-3">
                <CreditCard className="h-4 w-4 text-foreground" /> 03 / PAYMENT BREAKDOWN
              </span>

              <div className="space-y-2.5 text-xs text-muted-foreground font-sans">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono font-bold text-foreground">${subtotalAmount.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Discount Applied</span>
                    <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping & Delivery</span>
                  <span className="font-mono font-bold text-foreground">COMPLIMENTARY</span>
                </div>
                <div className="flex justify-between font-bold text-foreground pt-3 border-t border-border/80 text-xs">
                  <span className="uppercase tracking-wider">Total Amount Paid</span>
                  <span className="text-base font-mono font-extrabold text-foreground">
                    ${totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Address & Support */}
          <div className="space-y-6">
            {/* Delivery Destination */}
            <div className="bg-card border border-border/80 rounded-none p-5 space-y-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2 border-b border-border/60 pb-3">
                <MapPin className="h-4 w-4 text-foreground" /> DESTINATION
              </span>

              <div className="space-y-1 text-xs leading-relaxed">
                <p className="font-bold text-foreground uppercase tracking-wide">
                  {order.shipping_first_name} {order.shipping_last_name}
                </p>
                <p className="text-muted-foreground">{order.shipping_address}</p>
                <p className="text-muted-foreground">
                  {order.shipping_city}, {order.shipping_country}
                </p>
                {order.email && (
                  <p className="pt-2 flex items-center gap-1.5 border-t border-border/60 text-foreground font-mono text-[11px] mt-2">
                    <Mail className="h-3 w-3 text-muted-foreground" /> {order.email}
                  </p>
                )}
              </div>
            </div>

            {/* Assistance Card */}
            <div className="bg-secondary/30 border border-border/80 rounded-none p-5 space-y-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-foreground" /> NEED ASSISTANCE?
              </span>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Questions about your delivery, exchanges, or returns? Our atelier support team is available 24/7.
              </p>
              <Button asChild variant="outline" size="sm" className="w-full rounded-full h-9 text-xs font-bold uppercase tracking-widest border-border/80 hover:bg-secondary">
                <Link href="/about">Contact Atelier Support</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
