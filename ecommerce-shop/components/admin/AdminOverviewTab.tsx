"use client";

import { useMemo } from "react";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  ChevronRight,
  Eye,
  TrendingUp,
  ArrowUpRight,
  Clock,
  Layers,
  Award,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { StoreProduct, StoreOrder } from "@/lib/store";
import type { AdminTab, AdminTheme } from "./AdminSidebar";

export interface DashboardStatsData {
  overview?: {
    totalRevenue?: number;
    totalOrders?: number;
    totalUsers?: number;
    totalProducts?: number;
    activeProducts?: number;
    newUsersThisMonth?: number;
    totalPayments?: number;
  };
  ordersByStatus?: Record<string, number>;
}

interface AdminOverviewTabProps {
  stats?: DashboardStatsData | null;
  products: StoreProduct[];
  orders: StoreOrder[];
  theme?: AdminTheme;
  onNavigateTab: (tab: AdminTab) => void;
  onSelectOrder: (order: StoreOrder) => void;
  onEditProduct: (product: StoreProduct) => void;
  onUpdateOrderStatus: (orderId: string, status: string) => void;
}

export const AdminOverviewTab = ({
  stats,
  products,
  orders,
  onNavigateTab,
  onSelectOrder,
}: AdminOverviewTabProps) => {
  // ── Metrics Calculation ──────────────────────────────────────────────────
  const totalRevenue = useMemo(() => {
    if (stats?.overview?.totalRevenue !== undefined && stats.overview.totalRevenue > 0) {
      return stats.overview.totalRevenue;
    }
    return orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.total, 0);
  }, [stats, orders]);

  const totalOrdersCount = useMemo(() => {
    if (stats?.overview?.totalOrders !== undefined && stats.overview.totalOrders > 0) {
      return stats.overview.totalOrders;
    }
    return orders.length;
  }, [stats, orders]);

  const totalCustomers = useMemo(() => {
    if (stats?.overview?.totalUsers !== undefined && stats.overview.totalUsers > 0) {
      return stats.overview.totalUsers;
    }
    const emails = new Set(orders.map((o) => o.contact.email).filter(Boolean));
    return Math.max(emails.size, 1);
  }, [stats, orders]);

  const activeProductsCount = useMemo(() => {
    if (stats?.overview?.activeProducts !== undefined && stats.overview.activeProducts > 0) {
      return stats.overview.activeProducts;
    }
    return products.length;
  }, [stats, products]);

  const recentOrders = useMemo(() => orders.slice(0, 6), [orders]);

  return (
    <div className="space-y-6 text-xs select-none animate-in fade-in duration-200">

      {/* ── Page Banner / Quick Nav Bar ────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-6 rounded-none bg-secondary border border-border/80 flex items-center justify-center">
              <TrendingUp className="h-3.5 w-3.5 text-foreground" />
            </div>
            <h2 className="text-sm font-bold tracking-tight text-foreground uppercase">Executive Overview</h2>
          </div>
          <p className="text-[11px] text-muted-foreground ml-8">
            Real-time business performance analytics, order stream, and management shortcuts
          </p>
        </div>

        {/* Quick Management Shortcuts */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => onNavigateTab("products")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-widest bg-background border border-border/80 text-foreground hover:bg-secondary transition cursor-pointer"
          >
            <Package className="h-3 w-3" /> Catalog
          </button>
          <button
            onClick={() => onNavigateTab("categories")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-widest bg-background border border-border/80 text-foreground hover:bg-secondary transition cursor-pointer"
          >
            <Tag className="h-3 w-3" /> Categories
          </button>
          <button
            onClick={() => onNavigateTab("brands")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-widest bg-background border border-border/80 text-foreground hover:bg-secondary transition cursor-pointer"
          >
            <Award className="h-3 w-3" /> Brands
          </button>
          <button
            onClick={() => onNavigateTab("collections")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-widest bg-background border border-border/80 text-foreground hover:bg-secondary transition cursor-pointer"
          >
            <Layers className="h-3 w-3" /> Collections
          </button>
        </div>
      </div>

      {/* ── Square Metric Cards ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Metric 1: Total Revenue */}
        <div className="bg-card border border-border/80 rounded-none p-5 shadow-xs hover:border-foreground/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
              TOTAL REVENUE
            </span>
            <div className="h-7 w-7 rounded-none bg-secondary/60 border border-border/80 flex items-center justify-center text-foreground">
              <DollarSign className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-serif font-extrabold tracking-tight text-foreground">
              ${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>Net sales volume</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center">
              +12.4% <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Metric 2: Total Orders */}
        <div className="bg-card border border-border/80 rounded-none p-5 shadow-xs hover:border-foreground/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
              CUSTOMER ORDERS
            </span>
            <div className="h-7 w-7 rounded-none bg-secondary/60 border border-border/80 flex items-center justify-center text-foreground">
              <ShoppingBag className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-serif font-extrabold tracking-tight text-foreground">
              {totalOrdersCount}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>Customer checkouts</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center">
              +8.1% <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Metric 3: Active Customers */}
        <div className="bg-card border border-border/80 rounded-none p-5 shadow-xs hover:border-foreground/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
              ACTIVE CUSTOMERS
            </span>
            <div className="h-7 w-7 rounded-none bg-secondary/60 border border-border/80 flex items-center justify-center text-foreground">
              <Users className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-serif font-extrabold tracking-tight text-foreground">
              {totalCustomers}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>Verified accounts</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center">
              +5.3% <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        {/* Metric 4: Active Catalog */}
        <div className="bg-card border border-border/80 rounded-none p-5 shadow-xs hover:border-foreground/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
              CATALOG ITEMS
            </span>
            <div className="h-7 w-7 rounded-none bg-secondary/60 border border-border/80 flex items-center justify-center text-foreground">
              <Package className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-serif font-extrabold tracking-tight text-foreground">
              {activeProductsCount}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
            <span>Active SKUs</span>
            <span className="text-foreground font-bold">In Stock</span>
          </div>
        </div>

      </div>

      {/* ── Recent Activity Stream (Square Table) ────────────────────────────── */}
      <div className="bg-card border border-border/80 rounded-none overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-border/80 bg-secondary/30 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" /> Recent Activity Stream
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Live updates on latest customer purchases and fulfillment status
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigateTab("orders")}
            className="h-8 rounded-none border-border/80 text-xs font-mono font-bold uppercase tracking-wider text-foreground hover:bg-secondary cursor-pointer"
          >
            All Orders ({orders.length}) <ChevronRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/80 bg-secondary/40 font-mono text-[10px] uppercase text-muted-foreground">
                <th className="py-3 px-5">Order ID</th>
                <th className="py-3 px-5">Customer</th>
                <th className="py-3 px-5">Quantity</th>
                <th className="py-3 px-5">Total</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-normal">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted-foreground font-mono uppercase tracking-wider">
                    No recent store activity.
                  </td>
                </tr>
              ) : (
                recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-secondary/30 transition-colors">
                    {/* Order ID */}
                    <td className="py-3 px-5 font-mono font-bold text-foreground">#{o.id}</td>

                    {/* Customer */}
                    <td className="py-3 px-5">
                      <div className="font-bold text-foreground">{o.delivery.firstName} {o.delivery.lastName}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{o.contact.email}</div>
                    </td>

                    {/* Quantity */}
                    <td className="py-3 px-5 text-muted-foreground font-mono text-xs">
                      {o.items.length} {o.items.length === 1 ? "ITEM" : "ITEMS"}
                    </td>

                    {/* Total */}
                    <td className="py-3 px-5 font-mono font-bold text-foreground">
                      ${o.total.toFixed(2)}
                    </td>

                    {/* Status Pill */}
                    <td className="py-3 px-5">
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider border",
                          o.status === "paid" || o.status === "delivered" || o.status === "confirmed"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                            : o.status === "pending"
                            ? "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800"
                            : o.status === "shipped"
                            ? "bg-blue-50 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800"
                            : "bg-secondary text-muted-foreground border-border/80"
                        )}
                      >
                        {o.status}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-5 text-right">
                      <Button
                        size="sm"
                        onClick={() => onSelectOrder(o)}
                        className="h-7 px-3 rounded-none text-[10px] font-bold uppercase tracking-wider bg-foreground text-background hover:opacity-90 cursor-pointer shadow-2xs"
                      >
                        <Eye className="h-3 w-3 mr-1" /> View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
