"use client";

import { useState, useMemo } from "react";
import {
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  Layers,
  ArrowUpDown,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { StoreProduct } from "@/lib/store";
import type { AdminTheme } from "./AdminSidebar";

interface AdminProductsTabProps {
  products: StoreProduct[];
  loading: boolean;
  theme?: AdminTheme;
  onOpenCreate: () => void;
  onOpenCreateVariant?: (productId?: string) => void;
  onEditProduct: (product: StoreProduct) => void;
  onDeleteProduct: (product: StoreProduct) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const AdminProductsTab = ({
  products,
  loading,
  theme = "classic",
  onOpenCreate,
  onOpenCreateVariant,
  onEditProduct,
  onDeleteProduct,
  searchQuery,
  setSearchQuery,
}: AdminProductsTabProps) => {
  const [badgeFilter, setBadgeFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<"name" | "price" | "createdAt">("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesSearch =
          !searchQuery ||
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.slug.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesBadge = badgeFilter === "all" || p.badge?.toLowerCase() === badgeFilter.toLowerCase();
        return matchesSearch && matchesBadge;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === "name") cmp = a.name.localeCompare(b.name);
        else if (sortField === "price") cmp = a.price - b.price;
        else cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return sortDir === "asc" ? cmp : -cmp;
      });
  }, [products, searchQuery, badgeFilter, sortField, sortDir]);

  const handleSort = (field: "name" | "price" | "createdAt") => {
    if (field === sortField) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  return (
    <div className="space-y-5 text-xs select-none animate-in fade-in duration-200">
      {/* ── Page Header ───────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-6 rounded-none bg-secondary border border-border/80 flex items-center justify-center">
              <Package className="h-3.5 w-3.5 text-foreground" />
            </div>
            <h2 className="text-sm font-bold tracking-tight text-foreground uppercase">Store Products Catalog</h2>
          </div>
          <p className="text-[11px] text-muted-foreground ml-8">
            Manage store catalog, prices, categories, and inventory variants ·{" "}
            <span className="text-foreground font-semibold">{filteredProducts.length} items</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenCreateVariant && (
            <Button
              onClick={() => onOpenCreateVariant()}
              variant="outline"
              size="sm"
              className="rounded-none h-8 text-xs font-bold uppercase tracking-wider border-border/80 hover:bg-secondary text-foreground cursor-pointer shadow-2xs"
            >
              <Layers className="h-3.5 w-3.5 mr-1.5" /> Post Variant
            </Button>
          )}

          <Button
            onClick={onOpenCreate}
            size="sm"
            className="rounded-none h-8 px-4 text-xs font-bold uppercase tracking-wider bg-foreground text-background hover:opacity-90 cursor-pointer shadow-2xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Post Product
          </Button>
        </div>
      </div>

      {/* ── Square Filter & Search Controls Bar ───────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-secondary/30 border border-border/80 p-3 rounded-none">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          <Filter className="h-3.5 w-3.5 text-muted-foreground shrink-0 mr-1" />
          {[
            { id: "all", label: `ALL (${products.length})` },
            { id: "new", label: "NEW DROPS" },
            { id: "bestseller", label: "BESTSELLERS" },
            { id: "sale", label: "ON SALE" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setBadgeFilter(tab.id)}
              className={cn(
                "px-3 py-1.5 rounded-none text-[10px] font-mono font-bold tracking-widest uppercase transition cursor-pointer border",
                badgeFilter === tab.id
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
            placeholder="FILTER PRODUCTS..."
            className="w-full bg-background border border-border/80 rounded-none pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground font-mono uppercase focus:outline-none focus:border-foreground transition"
          />
        </div>
      </div>

      {/* ── Products Table Card (Square Design) ────────────────────────────── */}
      <div className="bg-card border border-border/80 rounded-none overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/80 bg-secondary/30 text-muted-foreground uppercase font-mono text-[10px]">
                <th className="py-3 px-5">
                  <button
                    onClick={() => handleSort("name")}
                    className="flex items-center gap-1 hover:text-foreground transition cursor-pointer"
                  >
                    Product <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-3 px-5">
                  <button
                    onClick={() => handleSort("price")}
                    className="flex items-center gap-1 hover:text-foreground transition cursor-pointer"
                  >
                    Price <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="py-3 px-5">Badge</th>
                <th className="py-3 px-5">Collection</th>
                <th className="py-3 px-5">Created</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border/40">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground font-mono uppercase tracking-wider">
                    Loading store products...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground">
                    <p className="font-bold text-foreground uppercase tracking-wide">No Products Found</p>
                    <p className="text-[11px] text-muted-foreground mt-1">No products match your active filter criteria.</p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-secondary/30 transition-colors">
                    {/* Product Info */}
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-none border border-border/80 bg-secondary/30 overflow-hidden shrink-0">
                          {p.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                              <Package className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-foreground text-xs uppercase tracking-tight">
                            {p.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground font-mono">
                            ID: #{p.id} · /{p.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="py-3 px-5 font-mono">
                      <div className="font-bold text-foreground text-xs">
                        ${p.price.toFixed(2)}
                      </div>
                      {p.compareAt != null && p.compareAt > p.price && (
                        <div className="text-[10px] text-muted-foreground line-through">
                          ${p.compareAt.toFixed(2)}
                        </div>
                      )}
                    </td>

                    {/* Badge */}
                    <td className="py-3 px-5">
                      {p.badge ? (
                        <span className="px-2.5 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider bg-foreground text-background border border-foreground">
                          {p.badge}
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-muted-foreground uppercase">
                          Standard
                        </span>
                      )}
                    </td>

                    {/* Collection */}
                    <td className="py-3 px-5 text-foreground font-mono text-xs uppercase">
                      {p.collection || "Essentials"}
                    </td>

                    {/* Created Date */}
                    <td className="py-3 px-5 text-muted-foreground font-mono text-[11px]">
                      {new Date(p.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {onOpenCreateVariant && (
                          <button
                            onClick={() => onOpenCreateVariant(p.id)}
                            title="Post Variant"
                            className="p-1.5 rounded-none border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:bg-secondary transition cursor-pointer"
                          >
                            <Layers className="h-3.5 w-3.5" />
                          </button>
                        )}

                        <button
                          onClick={() => onEditProduct(p)}
                          title="Edit Product"
                          className="p-1.5 rounded-none border border-border/80 bg-background text-muted-foreground hover:text-foreground hover:bg-secondary transition cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => onDeleteProduct(p)}
                          title="Delete Product"
                          className="p-1.5 rounded-none border border-transparent text-muted-foreground hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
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
