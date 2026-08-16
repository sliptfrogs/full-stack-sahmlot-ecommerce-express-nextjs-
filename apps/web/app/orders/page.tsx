"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Package,
  Truck,
  Search,
  ChevronRight,
  Loader2,
  RotateCcw,
  Receipt,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Filter,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useOrders } from "@/hooks/useOrders";
import { useAuthStore } from "@/store/authStore";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ApiOrder } from "@/lib/adapters";

// ── Status configuration ──────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, {
  label: string;
  icon: React.FC<{ className?: string }>;
  pill: string;
  step: number; // 0-3 for stepper
}> = {
  pending: {
    label: "Pending",
    icon: Clock,
    pill: "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    step: 0,
  },
  paid: {
    label: "Paid",
    icon: CheckCircle2,
    pill: "bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
    step: 1,
  },
  processing: {
    label: "Processing",
    icon: Package,
    pill: "bg-violet-50 text-violet-800 border-violet-300 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800",
    step: 1,
  },
  shipped: {
    label: "Shipped",
    icon: Truck,
    pill: "bg-blue-50 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    step: 2,
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircle2,
    pill: "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    step: 3,
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    pill: "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    step: 3,
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    pill: "bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    step: -1,
  },
  failed: {
    label: "Failed",
    icon: AlertCircle,
    pill: "bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    step: -1,
  },
};

function getStatusConfig(status: string) {
  return STATUS_CONFIG[status.toLowerCase()] ?? STATUS_CONFIG.pending;
}

// ── Status Stepper ──────────────────────────────────────────────────────
const STEPS = ["Placed", "Processing", "Shipped", "Delivered"];

function OrderStepper({ statusStep, isCancelled }: { statusStep: number; isCancelled: boolean }) {
  if (isCancelled) {
    return (
      <div className="flex items-center justify-center gap-1.5 text-rose-500 dark:text-rose-400 text-[10px] font-medium text-center">
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        Order was cancelled or failed
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center max-w-xs sm:max-w-lg mx-auto w-full px-2">
      {STEPS.map((step, i) => {
        const isCompleted = statusStep >= i;
        const isActive = statusStep === i;
        const isLast = i === STEPS.length - 1;
        return (
          <div key={step} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center justify-center shrink-0">
              <div
                className={cn(
                  "h-2.5 w-2.5 rounded-full border transition-all",
                  isCompleted
                    ? "bg-foreground border-foreground"
                    : "bg-transparent border-border",
                  isActive && "ring-2 ring-foreground/20 scale-110"
                )}
              />
              <span
                className={cn(
                  "mt-1.5 text-[9px] uppercase tracking-wider font-bold whitespace-nowrap text-center hidden sm:block",
                  isCompleted ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {step}
              </span>
            </div>
            {!isLast && (
              <div
                className={cn(
                  "flex-1 h-0.5 mx-2 transition-all",
                  statusStep > i ? "bg-foreground" : "bg-border/60"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Status Pill ─────────────────────────────────────────────────────────
function StatusPill({ status }: { status: string }) {
  const cfg = getStatusConfig(status);
  const Icon = cfg.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest border shadow-2xs",
        cfg.pill
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {cfg.label}
    </span>
  );
}

// ── Square Order Card ──────────────────────────────────────────────────────────
function OrderCard({ order }: { order: ApiOrder }) {
  const statusLower = (order.status || "pending").toLowerCase();
  const cfg = getStatusConfig(statusLower);
  const isCancelled = statusLower === "cancelled" || statusLower === "failed";
  const items = order.items ?? [];
  const totalAmount = parseFloat(order.total_amount) || 0;
  const visibleItems = items.slice(0, 2);
  const extraItems = items.length - 2;

  return (
    <article className="group bg-card border border-border/80 rounded-none overflow-hidden transition-all hover:border-foreground/40">
      {/* ── Header Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 border-b border-border/80 bg-secondary/30">
        <div className="flex flex-wrap items-center gap-5 sm:gap-8">
          {/* Order number */}
          <div>
            <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground block mb-0.5">
              ORDER ID
            </span>
            <p className="font-mono font-bold text-xs text-foreground">#{order.id}</p>
          </div>

          {/* Total */}
          <div>
            <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground block mb-0.5">
              TOTAL AMOUNT
            </span>
            <p className="font-mono font-bold text-sm text-foreground">${totalAmount.toFixed(2)}</p>
          </div>

          {/* Recipient */}
          <div className="hidden sm:block">
            <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground block mb-0.5">
              RECIPIENT
            </span>
            <p className="text-xs font-bold text-foreground truncate max-w-[130px]">
              {order.shipping_first_name} {order.shipping_last_name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StatusPill status={order.status || "pending"} />
          <Link
            href={`/orders/${order.id}`}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-foreground text-background text-[10px] font-bold uppercase tracking-widest hover:opacity-90 transition-all cursor-pointer shadow-2xs"
          >
            Details <ChevronRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* ── Square Stepper ── */}
      <div className="p-4 sm:p-5 border-b border-border/60">
        <OrderStepper statusStep={cfg.step} isCancelled={isCancelled} />
      </div>

      {/* ── Item list ── */}
      {visibleItems.length > 0 && (
        <div className="px-5 divide-y divide-border/40">
          {visibleItems.map((item, idx) => (
            <div key={idx} className="py-3.5 flex items-center gap-4">
              {/* Square Thumbnail Frame */}
              <div className="h-12 w-12 rounded-none border border-border/80 bg-secondary/30 overflow-hidden shrink-0">
                {item.product?.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.product.thumbnail_url}
                    alt={item.product.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Package className="h-4 w-4 text-muted-foreground opacity-40" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-foreground uppercase tracking-tight truncate leading-tight">
                  {item.product?.title || `Product #${item.product_id}`}
                </p>
                <p className="text-[10px] font-mono text-muted-foreground mt-0.5">
                  QTY {item.quantity} · ${parseFloat(item.price).toFixed(2)} EA
                </p>
              </div>

              {/* Line total */}
              <p className="text-xs font-mono font-bold text-foreground shrink-0">
                ${(parseFloat(item.price) * item.quantity).toFixed(2)}
              </p>
            </div>
          ))}

          {extraItems > 0 && (
            <div className="py-2.5">
              <Link href={`/orders/${order.id}`} className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">
                +{extraItems} MORE ITEM{extraItems > 1 ? "S" : ""} → VIEW FULL ORDER
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ── Square Footer ── */}
      <div className="px-5 py-3 border-t border-border/80 bg-secondary/10 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-muted-foreground text-[10px] font-mono uppercase tracking-wider">
          <Truck className="h-3.5 w-3.5 shrink-0 text-foreground" />
          <span>
            {order.shipping_city ? `${order.shipping_city}, ${order.shipping_country}` : "DESTINATION INFO N/A"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/orders/${order.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-none text-[10px] font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90 transition-all cursor-pointer shadow-2xs"
          >
            See Details <ChevronRight className="h-3 w-3" />
          </Link>
          <Link
            href={`/orders/${order.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-none text-[10px] font-bold uppercase tracking-widest border border-border/80 text-foreground hover:bg-secondary transition-all"
          >
            <Receipt className="h-3 w-3" /> Receipt
          </Link>
        </div>
      </div>
    </article>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function UserOrdersPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const { data: rawOrders, isLoading, refetch } = useOrders();
  const { addItem } = useCart();

  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusTab, setStatusTab] = useState<string>("all");

  useEffect(() => {
    setMounted(true);
  }, []);

  const orders: ApiOrder[] = useMemo(() => {
    if (!rawOrders) return [];
    return Array.isArray(rawOrders) ? rawOrders : [];
  }, [rawOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        !searchQuery ||
        String(o.id).includes(searchQuery) ||
        o.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.shipping_first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.items?.some((i) => i.product?.title?.toLowerCase().includes(searchQuery.toLowerCase()));

      const status = (o.status || "").toLowerCase();
      let matchesStatus = true;
      if (statusTab === "active") {
        matchesStatus = ["pending", "paid", "processing", "shipped"].includes(status);
      } else if (statusTab === "delivered") {
        matchesStatus = status === "delivered" || status === "completed";
      } else if (statusTab === "cancelled") {
        matchesStatus = status === "cancelled" || status === "failed";
      }
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusTab]);

  const handleReorder = (order: ApiOrder) => {
    if (!order.items) return;
    order.items.forEach((item) => {
      addItem({
        productId: String(item.product_id),
        size: "M",
        color: "Standard",
        quantity: item.quantity,
      });
    });
    router.push("/cart");
  };

  // ── Loading ──
  if (!mounted || isLoading) {
    return (
      <div className="container-page py-28 flex flex-col items-center justify-center min-h-[60vh] gap-3 select-none">
        <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
        <p className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground">FETCHING ORDER HISTORY…</p>
      </div>
    );
  }

  // ── Auth Gate ──
  if (!isAuthenticated && !user) {
    return (
      <div className="container-page py-24 max-w-sm mx-auto text-center space-y-5 select-none">
        <div className="h-14 w-14 rounded-none bg-secondary/80 border border-border/80 flex items-center justify-center mx-auto text-foreground">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-serif text-2xl font-extrabold text-foreground tracking-tight uppercase">SIGN IN REQUIRED</h1>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            Please sign in to access your complete order history and active shipment tracking.
          </p>
        </div>
        <Button asChild className="rounded-none h-11 text-xs font-bold uppercase tracking-widest px-8 bg-foreground text-background hover:opacity-90">
          <Link href="/login" className="inline-flex items-center gap-2">
            <User className="h-4 w-4" /> Sign In To Account
          </Link>
        </Button>
      </div>
    );
  }

  const STATUS_TABS = [
    { id: "all", label: `ALL (${orders.length})` },
    { id: "active", label: "ACTIVE" },
    { id: "delivered", label: "DELIVERED" },
    { id: "cancelled", label: "CANCELLED" },
  ];

  return (
    <div className="min-h-screen bg-background pb-24 pt-8 select-none">
      <div className="container-page max-w-3xl mx-auto px-4 sm:px-6 space-y-7">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/80 pb-5">
          <div>
            <nav className="flex items-center gap-2 text-[10px] font-mono font-bold text-muted-foreground mb-2 uppercase tracking-widest">
              <Link href="/profile" className="hover:text-foreground transition inline-flex items-center gap-1">
                <User className="h-3 w-3" /> PROFILE
              </Link>
              <span>/</span>
              <span className="text-foreground">ORDERS</span>
            </nav>
            <h1 className="text-2xl sm:text-3xl font-serif font-extrabold text-foreground uppercase tracking-tight">
              Order History & Tracking
            </h1>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Track active shipments, view invoices, and reorder past purchases.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-none text-[11px] font-mono font-bold uppercase tracking-widest border border-border/80 text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> REFRESH
            </button>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-none text-[11px] font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              CATALOG <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* ── Square Filter + Search Bar ── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-secondary/30 border border-border/80 rounded-none p-3">
          {/* Status tabs */}
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            <Filter className="h-3.5 w-3.5 text-muted-foreground shrink-0 mr-1" />
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusTab(tab.id)}
                className={cn(
                  "px-3 py-1.5 rounded-none text-[10px] font-mono font-bold tracking-widest uppercase transition-all cursor-pointer border",
                  statusTab === tab.id
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-muted-foreground border-transparent hover:text-foreground hover:bg-secondary"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-56 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH ORDER # OR ITEM…"
              className="w-full bg-background border border-border/80 rounded-none pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground font-mono uppercase focus:outline-none focus:border-foreground transition"
            />
          </div>
        </div>

        {/* ── Order Cards ── */}
        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-card border border-border/80 rounded-none p-8">
            <div className="h-14 w-14 rounded-none bg-secondary/60 border border-border/80 flex items-center justify-center text-muted-foreground">
              {searchQuery || statusTab !== "all" ? (
                <Search className="h-6 w-6" />
              ) : (
                <Sparkles className="h-6 w-6" />
              )}
            </div>
            <div>
              <h3 className="font-serif font-extrabold text-lg uppercase text-foreground tracking-tight">
                {searchQuery || statusTab !== "all" ? "NO MATCHING ORDERS" : "NO ORDERS YET"}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground max-w-xs leading-relaxed">
                {searchQuery || statusTab !== "all"
                  ? "Try adjusting your filters or clearing your search query."
                  : "Your future purchases will appear here. Explore our latest drops."}
              </p>
            </div>
            {statusTab !== "all" || searchQuery ? (
              <button
                onClick={() => { setStatusTab("all"); setSearchQuery(""); }}
                className="text-xs font-mono font-bold uppercase tracking-widest text-foreground underline underline-offset-4 hover:opacity-75 transition cursor-pointer"
              >
                CLEAR FILTERS
              </button>
            ) : (
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-none text-xs font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90 transition-opacity"
              >
                START SHOPPING <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
