"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  CheckCircle2,
  AlertCircle,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { useMe } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import { api } from "@/lib/api";
import { mapApiProducts } from "@/lib/adapters";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { StoreProduct, StoreOrder } from "@/lib/store";
import { customToast } from "@/components/ui/custom-toast";

import { AdminSidebar, AdminTab, AdminTheme } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminOverviewTab, DashboardStatsData } from "@/components/admin/AdminOverviewTab";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import { AdminOrdersTab } from "@/components/admin/AdminOrdersTab";
import AdminBrandsTab from "@/components/admin/AdminBrandsTab";
import AdminMenusTab from "@/components/admin/AdminMenusTab";
import AdminCategoriesTab from "@/components/admin/AdminCategoriesTab";
import AdminCollectionsTab from "@/components/admin/AdminCollectionsTab";
import { AdminProductModal } from "@/components/admin/AdminProductModal";
import { AdminCreateVariantModal } from "@/components/admin/AdminCreateVariantModal";
import { AdminOrderDetailDrawer } from "@/components/admin/AdminOrderDetailDrawer";

// ---------------------------------------------------------------------------
// Admin Route Guard
// ---------------------------------------------------------------------------
const AdminGuard = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const { data: me, isLoading } = useMe();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isLoading && (!me || me.role !== "ADMIN")) {
      router.replace("/admin/login");
    }
  }, [me, isLoading, router, mounted]);

  if (!mounted || isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-950 text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-slate-400 font-medium">Verifying Administrator Access...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

// ---------------------------------------------------------------------------
// Main Admin Dashboard
// ---------------------------------------------------------------------------
export default function AdminPage() {
  const router = useRouter();
  const { data: me } = useMe();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [theme, setTheme] = useState<AdminTheme>("classic");
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const isClassic = theme === "classic";

  // Data States
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modals & Drawers
  const [editProduct, setEditProduct] = useState<StoreProduct | null | undefined>(undefined);
  const [variantModalProductId, setVariantModalProductId] = useState<string | null | undefined>(undefined);
  const [deleteProduct, setDeleteProduct] = useState<StoreProduct | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<StoreOrder | null>(null);

  // Toast State
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (type: "success" | "error", msg: string, title?: string) => {
    if (type === "success") {
      customToast.success(msg, title || "ADMIN NOTIFICATION");
    } else {
      customToast.error(msg, title || "SYSTEM ERROR");
    }
  };

  // ── Fetch Dashboard Analytics ─────────────────────────────────────────────
  const fetchDashboardStats = useCallback(async () => {
    try {
      const res = await api.get<{ success: boolean; data: DashboardStatsData }>("/admin/dashboard");
      if (res.data?.data) {
        setStats(res.data.data);
      }
    } catch {
      // Fallback stats computed dynamically
    }
  }, []);

  // ── Fetch Products Catalog ────────────────────────────────────────────────
  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await api.get<{ success: boolean; data: { products: any[] } }>("/product/search", {
        params: { limit: 100 },
      });
      const raw = res.data?.data?.products ?? [];
      setProducts(mapApiProducts(raw));
    } catch {
      showToast("error", "Failed to load store products.");
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  // ── Fetch Orders ──────────────────────────────────────────────────────────
  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res = await api.get<{ success: boolean; data: { orders?: any[]; rows?: any[] } | any[] }>(
        "/orders/admin/all",
        { params: { limit: 100 } }
      );
      const rawData = res.data?.data;
      const rawOrders = Array.isArray(rawData) ? rawData : rawData?.orders ?? rawData?.rows ?? [];
      const mappedOrders: StoreOrder[] = rawOrders.map((o: any) => ({
        id: String(o.id),
        items: (o.items ?? []).map((it: any) => ({
          productId: String(it.product_id),
          productName: it.product?.title ?? `Product #${it.product_id}`,
          size: it.size ?? "M",
          color: it.color ?? "Standard",
          quantity: it.quantity,
          unitPrice: parseFloat(it.price) || 0,
        })),
        contact: {
          email: o.email || o.user?.email || "",
          phone: o.phone || "",
        },
        delivery: {
          firstName: o.shipping_first_name || o.user?.profile?.first_name || "",
          lastName: o.shipping_last_name || o.user?.profile?.last_name || "",
          address: o.shipping_address || "",
          city: o.shipping_city || "",
          postalCode: o.shipping_zip_code || "",
          country: o.shipping_country || "",
        },
        subtotal: parseFloat(o.subtotal_amount) || 0,
        shipping: 0,
        total: parseFloat(o.total_amount) || 0,
        status: (o.status?.toLowerCase() as any) || "pending",
        createdAt: o.created_at || o.createdAt || new Date().toISOString(),
      }));
      setOrders(mappedOrders);
    } catch {
      showToast("error", "Failed to load customer orders.");
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchDashboardStats(), fetchProducts(), fetchOrders()]);
    setIsRefreshing(false);
    showToast("success", "Dashboard data synced with Express API");
  };

  useEffect(() => {
    fetchDashboardStats();
    fetchProducts();
    fetchOrders();
  }, [fetchDashboardStats, fetchProducts, fetchOrders]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const handleDeleteProduct = async (id: string) => {
    try {
      await api.delete(`/product/${id}`);
      showToast("success", "Product removed from catalog successfully");
      fetchProducts();
    } catch {
      showToast("error", "Failed to delete product");
    } finally {
      setDeleteProduct(null);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.patch(`/orders/admin/${orderId}/status`, { status: newStatus.toUpperCase() });
      showToast("success", `Order #${orderId} status updated to ${newStatus.toUpperCase()}`);
      fetchOrders();
      fetchDashboardStats();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((o) => (o ? { ...o, status: newStatus as any } : null));
      }
    } catch {
      showToast("error", "Failed to update order status");
    }
  };

  const handleSignOut = () => {
    useAuthStore.getState().clearAuth();
    router.push("/admin/login");
  };

  const pendingOrdersCount = orders.filter(
    (o) => o.status === "pending" || o.status === "confirmed"
  ).length;

  const tabTitles: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: {
      title: "Overview",
      subtitle: "Key store metrics and order activity",
    },
    products: {
      title: "Products",
      subtitle: "Manage inventory, variants, and pricing",
    },
    orders: {
      title: "Orders",
      subtitle: "Order fulfillment and customer delivery",
    },
    brands: {
      title: "Collab Brands",
      subtitle: "Manage partner logos and storefront marquee banners",
    },
    menus: {
      title: "Navigation Menus",
      subtitle: "Configure header navigation items, mega-menus, and links",
    },
    categories: {
      title: "Categories",
      subtitle: "Manage store taxonomy and product categories",
    },
    collections: {
      title: "Collections",
      subtitle: "Manage seasonal capsules, lookbooks, and targeted collections",
    },
  };

  return (
    <AdminGuard>
      <div
        className={cn(
          "min-h-screen flex font-sans antialiased transition-colors duration-150",
          isClassic ? "bg-[#fcfcfd] text-slate-900" : "bg-[#0b0f17] text-slate-100"
        )}
      >
        {/* Toast Feedback */}
        {toast && (
          <div
            className={cn(
              "fixed top-4 right-4 z-50 flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-xs font-medium shadow-md animate-in slide-in-from-top-2",
              toast.type === "success"
                ? "bg-slate-900 border-slate-800 text-slate-100 dark:bg-slate-100 dark:border-slate-200 dark:text-slate-900"
                : "bg-rose-950/90 border-rose-800 text-rose-200"
            )}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 dark:text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span>{toast.msg}</span>
          </div>
        )}

        {/* ── Left Collapsible Sidebar ─────────────────────────────────────── */}
        <AdminSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          theme={theme}
          setTheme={setTheme}
          pendingOrdersCount={pendingOrdersCount}
          totalProductsCount={products.length}
          userName={me?.profile?.first_name ? `${me.profile.first_name} ${me.profile.last_name || ""}` : "System Admin"}
          userEmail={me?.email || "admin@sahmlot.com"}
          onSignOut={handleSignOut}
        />

        {/* ── Main Layout Body ────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <AdminHeader
            activeTabTitle={tabTitles[activeTab].title}
            activeTabSubtitle={tabTitles[activeTab].subtitle}
            theme={theme}
            setTheme={setTheme}
            onRefresh={handleRefreshAll}
            onOpenCreateProduct={() => setEditProduct(null)}
            onNavigateTab={setActiveTab}
            isRefreshing={isRefreshing}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />

          {/* Tab Content Body */}
          <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-8">
            {activeTab === "overview" && (
              <AdminOverviewTab
                stats={stats}
                products={products}
                orders={orders}
                theme={theme}
                onNavigateTab={setActiveTab}
                onSelectOrder={setSelectedOrder}
                onEditProduct={setEditProduct}
                onUpdateOrderStatus={handleUpdateOrderStatus}
              />
            )}

            {activeTab === "products" && (
              <AdminProductsTab
                products={products}
                loading={loadingProducts}
                theme={theme}
                onOpenCreate={() => setEditProduct(null)}
                onOpenCreateVariant={(pId) => setVariantModalProductId(pId || null)}
                onEditProduct={setEditProduct}
                onDeleteProduct={setDeleteProduct}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />
            )}

            {activeTab === "orders" && (
              <AdminOrdersTab
                orders={orders}
                loading={loadingOrders}
                theme={theme}
                onSelectOrder={setSelectedOrder}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />
            )}

            {activeTab === "brands" && <AdminBrandsTab />}
            {activeTab === "menus" && <AdminMenusTab />}
            {activeTab === "categories" && <AdminCategoriesTab />}
            {activeTab === "collections" && <AdminCollectionsTab />}
          </main>
        </div>

        {/* ── Product Create / Edit Modal ─────────────────────────────────────── */}
        {editProduct !== undefined && (
          <AdminProductModal
            initial={editProduct}
            onClose={() => setEditProduct(undefined)}
            onSaved={() => {
              setEditProduct(undefined);
              showToast("success", editProduct ? "Product updated" : "New product created");
              fetchProducts();
            }}
          />
        )}

        {/* ── Create Product Variant Modal (POST /product-variant) ─────────────── */}
        {variantModalProductId !== undefined && (
          <AdminCreateVariantModal
            products={products}
            selectedProductId={variantModalProductId || undefined}
            onClose={() => setVariantModalProductId(undefined)}
            onSaved={() => {
              setVariantModalProductId(undefined);
              showToast("success", "Product variant posted successfully (`POST /product-variant`)");
              fetchProducts();
            }}
          />
        )}

        {/* ── Order Detail Slide-over Drawer ─────────────────────────────────── */}
        {selectedOrder && (
          <AdminOrderDetailDrawer
            order={selectedOrder}
            onClose={() => setSelectedOrder(null)}
            onUpdateOrderStatus={handleUpdateOrderStatus}
          />
        )}

        {/* ── Square Delete Confirmation Dialog (Collab Brand Style) ─────────────────────── */}
        {deleteProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 select-none font-sans antialiased">
            <div className="bg-card text-card-foreground border border-border/80 rounded-none w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
              {/* Header */}
              <div className="p-4 px-6 border-b border-border/80 flex items-center justify-between bg-rose-500/10 dark:bg-rose-950/40">
                <div className="flex items-center gap-2.5">
                  <div className="h-7 w-7 rounded-none bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800 flex items-center justify-center">
                    <Trash2 className="h-3.5 w-3.5" />
                  </div>
                  <h3 className="font-serif font-extrabold text-sm uppercase tracking-wider text-rose-800 dark:text-rose-300">
                    REMOVE PRODUCT FORM
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteProduct(null)}
                  className="p-1 rounded-none text-muted-foreground hover:text-foreground transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4 text-xs">
                <div className="p-3.5 rounded-none bg-rose-50 border border-rose-300 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 flex items-center gap-2.5 font-medium">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>This action cannot be undone. Product will be permanently removed.</span>
                </div>

                <div className="space-y-1">
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    Are you sure you want to delete <strong className="text-foreground uppercase font-bold">{deleteProduct.name}</strong> from your storefront catalog?
                  </p>
                  <p className="text-[11px] font-mono text-muted-foreground">
                    ID: #{deleteProduct.id} · Slug: /{deleteProduct.slug}
                  </p>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-border/80 flex items-center justify-end gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setDeleteProduct(null)}
                    className="h-9 rounded-none border-border/80 bg-background text-foreground text-xs font-semibold px-4 cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => handleDeleteProduct(deleteProduct.id)}
                    className="h-9 rounded-none bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider px-5 cursor-pointer shadow-2xs"
                  >
                    Confirm Delete
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminGuard>
  );
}
