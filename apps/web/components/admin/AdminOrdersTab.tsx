"use client";

import { useState, useMemo } from "react";
import {
  ShoppingBag,
  Search,
  Eye,
  CheckCircle2,
  Clock,
  Package,
  Truck,
  XCircle,
  AlertCircle,
  List,
  LayoutGrid,
  User,
  Calendar,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { StoreOrder } from "@/lib/store";
import type { AdminTheme } from "./AdminSidebar";
import { CustomSelect } from "@/components/ui/custom-select";

interface AdminOrdersTabProps {
  orders: StoreOrder[];
  loading: boolean;
  theme?: AdminTheme;
  onSelectOrder: (order: StoreOrder) => void;
  onUpdateOrderStatus: (orderId: string, status: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const STATUS_CONFIG: Record<string, {
  label: string;
  icon: React.FC<{ className?: string }>;
  pill: string;
  step: number;
}> = {
  pending: {
    label: "Pending",
    icon: Clock,
    pill: "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 rounded-none",
    step: 0,
  },
  paid: {
    label: "Paid",
    icon: CheckCircle2,
    pill: "bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800 rounded-none",
    step: 1,
  },
  processing: {
    label: "Processing",
    icon: Package,
    pill: "bg-violet-50 text-violet-800 border-violet-300 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800 rounded-none",
    step: 1,
  },
  shipped: {
    label: "Shipped",
    icon: Truck,
    pill: "bg-blue-50 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800 rounded-none",
    step: 2,
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircle2,
    pill: "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 rounded-none",
    step: 3,
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    pill: "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 rounded-none",
    step: 3,
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    pill: "bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 rounded-none",
    step: -1,
  },
};

function getStatusConfig(status: string) {
  return STATUS_CONFIG[status.toLowerCase()] ?? STATUS_CONFIG.pending;
}

const STEPS = ["Placed", "Processing", "Shipped", "Delivered"];

function OrderStepper({ statusStep, isCancelled }: { statusStep: number; isCancelled: boolean }) {
  if (isCancelled) {
    return (
      <div className="flex items-center justify-center gap-1.5 text-rose-600 dark:text-rose-400 text-[10px] font-mono uppercase tracking-wider text-center py-1">
        <XCircle className="h-3.5 w-3.5 shrink-0" />
        Order Cancelled or Voided
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center max-w-md mx-auto w-full px-2">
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
                  "mt-1.5 text-[9px] uppercase font-bold tracking-wider whitespace-nowrap text-center hidden sm:block",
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

export const AdminOrdersTab = ({
  orders,
  loading,
  theme = "classic",
  onSelectOrder,
  onUpdateOrderStatus,
  searchQuery,
  setSearchQuery,
}: AdminOrdersTabProps) => {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        !searchQuery ||
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.delivery.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.delivery.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.contact.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || o.status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, statusFilter]);

  const STATUS_OPTIONS = [
    { value: "pending", label: "Pending" },
    { value: "paid", label: "Paid" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="space-y-6 select-none animate-in fade-in duration-200">
      {/* ── Page Header & Controls ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-6 rounded-lg bg-secondary border border-border/80 flex items-center justify-center">
              <ShoppingBag className="h-3.5 w-3.5 text-foreground" />
            </div>
            <h2 className="text-sm font-bold tracking-tight text-foreground uppercase">Customer Orders Management</h2>
          </div>
          <p className="text-[11px] text-muted-foreground ml-8">
            Real-time fulfillment tracking, delivery steppers, and customer invoice management ·{" "}
            <span className="text-foreground font-semibold">{filteredOrders.length} orders</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center border border-border/80 rounded-none overflow-hidden bg-card">
            <button
              onClick={() => setViewMode("card")}
              className={cn("p-2 transition cursor-pointer text-xs rounded-none", viewMode === "card" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
              title="Card view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={cn("p-2 transition cursor-pointer text-xs rounded-none", viewMode === "table" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
              title="Table view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Filter & Search Bar ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-secondary/30 border border-border/80 p-3 rounded-none">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          {[
            { id: "all", label: `ALL (${orders.length})` },
            { id: "pending", label: "PENDING" },
            { id: "paid", label: "PAID" },
            { id: "shipped", label: "SHIPPED" },
            { id: "delivered", label: "DELIVERED" },
            { id: "cancelled", label: "CANCELLED" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={cn(
                "px-3 py-1.5 rounded-none text-[10px] font-mono font-bold tracking-widest uppercase transition cursor-pointer border",
                statusFilter === tab.id
                  ? "bg-foreground text-background border-foreground shadow-2xs"
                  : "bg-background text-muted-foreground border-border/80 hover:text-foreground hover:bg-secondary"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-60 shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="SEARCH ORDER # OR CUSTOMER..."
            className="w-full bg-background border border-border/80 rounded-none pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground font-mono uppercase focus:outline-none focus:border-foreground transition"
          />
        </div>
      </div>

      {/* ── Content View ─────────────────────────────────────────────────── */}
      {loading ? (
        <div className="py-20 text-center text-muted-foreground bg-card border border-border/80 rounded-2xl space-y-2">
          <ShoppingBag className="h-6 w-6 mx-auto animate-pulse opacity-40" />
          <p className="text-xs font-mono uppercase tracking-widest">Loading customer orders...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-20 text-center text-muted-foreground bg-card border border-border/80 rounded-2xl space-y-3 p-8">
          <ShoppingBag className="h-8 w-8 mx-auto opacity-30 text-muted-foreground" />
          <h3 className="font-bold text-sm text-foreground uppercase tracking-wide">No Matching Orders</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            No customer orders match your active filter or search query.
          </p>
        </div>
      ) : viewMode === "card" ? (
        /* ── Light Card View (Matching User Order History Card Layout) ── */
        <div className="space-y-4">
          {filteredOrders.map((o) => {
            const cfg = getStatusConfig(o.status);
            const isCancelled = o.status.toLowerCase() === "cancelled" || o.status.toLowerCase() === "failed";
            const items = o.items || [];
            const visibleItems = items.slice(0, 2);
            const extraItems = items.length - 2;

            return (
              <article
                key={o.id}
                className="bg-card border border-border/80 rounded-none overflow-hidden transition-all hover:border-border"
              >
                {/* Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 border-b border-border/80 bg-secondary/30">
                  <div className="flex flex-wrap items-center gap-6 sm:gap-8">
                    <div>
                      <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground block mb-0.5">
                        ORDER ID
                      </span>
                      <p className="font-mono font-bold text-xs text-foreground">#{o.id}</p>
                    </div>

                    <div>
                      <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground block mb-0.5">
                        TOTAL AMOUNT
                      </span>
                      <p className="font-mono font-bold text-sm text-foreground">${o.total.toFixed(2)}</p>
                    </div>

                    <div>
                      <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground block mb-0.5">
                        RECIPIENT
                      </span>
                      <p className="text-xs font-bold text-foreground truncate max-w-[150px]">
                        {o.delivery.firstName} {o.delivery.lastName}
                      </p>
                      <p className="text-[10px] text-muted-foreground font-mono truncate max-w-[150px]">{o.contact.email}</p>
                    </div>

                    <div className="hidden lg:block">
                      <span className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground block mb-0.5">
                        DATE PLACED
                      </span>
                      <p className="text-xs font-mono text-muted-foreground">
                        {new Date(o.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  </div>

                  {/* Status Dropdown & Action */}
                  <div className="flex items-center gap-3">
                    <CustomSelect
                      options={STATUS_OPTIONS}
                      value={o.status.toLowerCase()}
                      onChange={(val) => onUpdateOrderStatus(o.id, val)}
                      size="sm"
                      triggerClassName={cn(cfg.pill, "h-8 border font-mono font-bold uppercase tracking-wider rounded-none")}
                    />

                    <Button
                      size="sm"
                      onClick={() => onSelectOrder(o)}
                      className="rounded-none h-8 px-4 text-[10px] font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90 cursor-pointer shadow-2xs gap-1.5"
                    >
                      <Eye className="h-3 w-3" /> Details
                    </Button>
                  </div>
                </div>

                {/* Delivery Progress Stepper */}
                <div className="p-4 border-b border-border/60 bg-background/50">
                  <OrderStepper statusStep={cfg.step} isCancelled={isCancelled} />
                </div>

                {/* Item List Preview */}
                {visibleItems.length > 0 && (
                  <div className="px-5 divide-y divide-border/40">
                    {visibleItems.map((item, idx) => (
                      <div key={idx} className="py-3 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-xl border border-border/80 bg-secondary/30 flex items-center justify-center shrink-0">
                            <Package className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-foreground uppercase tracking-tight truncate">
                              {item.productName}
                            </p>
                            <p className="text-[10px] font-mono text-muted-foreground">
                              QTY {item.quantity} · Size: {item.size} · Color: {item.color}
                            </p>
                          </div>
                        </div>

                        <p className="text-xs font-mono font-bold text-foreground shrink-0">
                          ${(item.unitPrice * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}

                    {extraItems > 0 && (
                      <div className="py-2.5">
                        <button
                          onClick={() => onSelectOrder(o)}
                          className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        >
                          +{extraItems} MORE ITEM{extraItems > 1 ? "S" : ""} → VIEW IN DRAWER
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Card Footer */}
                <div className="px-5 py-3 border-t border-border/80 bg-secondary/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-muted-foreground text-[10px] font-mono uppercase tracking-wider">
                    <Truck className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>
                      {o.delivery.address ? `${o.delivery.address}, ${o.delivery.city}` : "ADDRESS INFO PENDING"}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
                    STATUS UPDATE: <strong className="text-foreground">{o.status.toUpperCase()}</strong>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* ── Light Table View ── */
        <div className="bg-card border border-border/80 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/80 bg-secondary/40 font-mono text-[10px] uppercase text-muted-foreground">
                  <th className="py-3 px-5">Order ID</th>
                  <th className="py-3 px-5">Customer</th>
                  <th className="py-3 px-5">Shipping Destination</th>
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">Total</th>
                  <th className="py-3 px-5 text-center">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="py-3 px-5 font-mono font-bold text-foreground">#{o.id}</td>
                    <td className="py-3 px-5">
                      <div className="font-bold text-foreground">{o.delivery.firstName} {o.delivery.lastName}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{o.contact.email}</div>
                    </td>
                    <td className="py-3 px-5 text-muted-foreground">
                      <div>{o.delivery.address}</div>
                      <div className="text-[10px] text-muted-foreground">{o.delivery.city}, {o.delivery.country}</div>
                    </td>
                    <td className="py-3 px-5 font-mono text-muted-foreground text-[11px]">
                      {new Date(o.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="py-3 px-5 font-mono font-bold text-foreground">${o.total.toFixed(2)}</td>
                    <td className="py-3 px-5 text-center">
                      <CustomSelect
                        options={STATUS_OPTIONS}
                        value={o.status.toLowerCase()}
                        onChange={(val) => onUpdateOrderStatus(o.id, val)}
                        size="sm"
                        triggerClassName="h-7 text-[10px] font-mono font-bold uppercase tracking-wider"
                      />
                    </td>
                    <td className="py-3 px-5 text-right">
                      <Button
                        size="sm"
                        onClick={() => onSelectOrder(o)}
                        className="h-7 px-3 rounded-full text-[10px] font-bold uppercase tracking-wider bg-foreground text-background hover:opacity-90 cursor-pointer"
                      >
                        <Eye className="h-3 w-3 mr-1" /> View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
