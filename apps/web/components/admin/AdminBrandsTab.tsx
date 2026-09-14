"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Award,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Globe,
  Tag,
  LayoutGrid,
  List,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, BASE_URL } from "@/lib/api";
import AdminCollabBrandModal, { CollabBrandItem } from "./AdminCollabBrandModal";
import { cn } from "@/lib/utils";
import { CustomSelect } from "@/components/ui/custom-select";

type ViewMode = "table" | "grid";

export default function AdminBrandsTab() {
  const [brands, setBrands] = useState<CollabBrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [selectedBrand, setSelectedBrand] = useState<CollabBrandItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notification, setNotification] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // ── Fetch ──────────────────────────────────────────────────────────────────
  const fetchBrands = async () => {
    setLoading(true);
    try {
      const res = await api.get("/collab-brands");
      if (res.data?.data) {
        setBrands(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching collab brands:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBrands();
  }, []);

  // ── Derived data ───────────────────────────────────────────────────────────
  const allCategories = useMemo(() => {
    const cats = new Set<string>();
    brands.forEach((b) => { if (b.category) cats.add(b.category); });
    return Array.from(cats).sort();
  }, [brands]);

  const filteredBrands = useMemo(() => {
    return brands.filter((b) => {
      const q = searchQuery.toLowerCase();
      const matchSearch = !searchQuery || b.name.toLowerCase().includes(q) || b.category?.toLowerCase().includes(q);
      const matchCat = categoryFilter === "all" || b.category === categoryFilter;
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? b.is_active !== false : b.is_active === false);
      return matchSearch && matchCat && matchStatus;
    });
  }, [brands, searchQuery, categoryFilter, statusFilter]);

  const activeCount = brands.filter((b) => b.is_active !== false).length;

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleOpenAddModal = () => {
    setSelectedBrand(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (b: CollabBrandItem) => {
    setSelectedBrand(b);
    setIsModalOpen(true);
  };

  const notify = (msg: string, type: "success" | "error" = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveBrand = async (values: CollabBrandItem) => {
    const isEditing = !!values.id;
    try {
      if (isEditing) {
        await api.put(`/collab-brands/${values.id}`, values);
      } else {
        await api.post("/collab-brands", values);
      }

      notify(isEditing ? "Brand updated successfully" : "Brand added to storefront");
      fetchBrands();
    } catch (err: any) {
      const errorMsg = err?.response?.data?.message || err?.message || "Failed to save brand";
      notify(errorMsg, "error");
      throw err;
    }
  };

  const handleDeleteBrand = async (id: number) => {
    try {
      await api.delete(`/collab-brands/${id}`);
      notify("Brand removed from storefront");
      fetchBrands();
    } catch {
      notify("Failed to delete brand", "error");
    }
    setDeleteConfirmId(null);
  };

  const categoryOptions = [
    { value: "all", label: "All Categories" },
    ...allCategories.map((c) => ({ value: c, label: c })),
  ];

  return (
    <div className="space-y-5 text-xs select-none font-sans antialiased">

      {/* ── Page Header ───────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-6 rounded-none bg-secondary border border-border/80 flex items-center justify-center">
              <Award className="h-3.5 w-3.5 text-foreground" />
            </div>
            <h2 className="text-sm font-bold tracking-tight text-foreground uppercase">Marquee Collab Brands</h2>
          </div>
          <p className="text-[11px] text-muted-foreground ml-8">
            Partner logos displayed in the storefront marquee banner ·{" "}
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{activeCount} active</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View mode toggle - Height h-8 */}
          <div className="flex items-center border border-border/80 rounded-none overflow-hidden bg-card h-8">
            <button
              onClick={() => setViewMode("table")}
              className={cn("h-8 px-2.5 transition cursor-pointer text-xs rounded-none flex items-center justify-center", viewMode === "table" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
              title="Table view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={cn("h-8 px-2.5 transition cursor-pointer text-xs rounded-none flex items-center justify-center", viewMode === "grid" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}
              title="Grid view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchBrands}
            className="rounded-none h-8 text-xs font-mono font-bold uppercase tracking-wider border-border/80 hover:bg-secondary text-foreground cursor-pointer shadow-2xs"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Refresh
          </Button>

          <Button
            onClick={handleOpenAddModal}
            className="rounded-none h-8 px-4 text-xs font-mono font-bold uppercase tracking-wider bg-foreground text-background hover:opacity-90 cursor-pointer shadow-2xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Add Brand
          </Button>
        </div>
      </div>

      {/* ── Notification Toast ─────────────────────────────────────────────────── */}
      {notification && (
        <div
          className={cn(
            "p-3 border text-xs flex items-center gap-2 font-mono font-bold uppercase rounded-none animate-in fade-in slide-in-from-top-1 duration-150",
            notification.type === "success"
              ? "bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
              : "bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800"
          )}
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{notification.msg}</span>
        </div>
      )}

      {/* ── Square Filter Bar (All Controls Uniform Height h-8) ────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-secondary/30 border border-border/80 p-3 rounded-none">
        {/* Search Input - Height h-8 */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="SEARCH BRAND OR CATEGORY..."
            className="w-full h-8 rounded-none bg-background border border-border/80 pl-8 pr-3 text-xs font-mono uppercase text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground transition"
          />
        </div>

        {/* Category filter CustomSelect - Height h-8 */}
        <div className="flex items-center gap-1.5 w-48">
          <CustomSelect
            options={categoryOptions}
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val)}
            size="sm"
            triggerClassName="h-8 rounded-none font-mono"
          />
        </div>

        {/* Status filter pills - Height h-8 */}
        <div className="flex items-center gap-1">
          {(["all", "active", "inactive"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "h-8 px-3 text-[10px] font-mono font-bold uppercase tracking-wider rounded-none border transition cursor-pointer flex items-center justify-center",
                statusFilter === s
                  ? "bg-foreground text-background border-foreground shadow-2xs"
                  : "bg-background text-muted-foreground border-border/80 hover:text-foreground hover:bg-secondary"
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <span className="ml-auto text-[10px] text-muted-foreground font-mono shrink-0">
          {filteredBrands.length} / {brands.length}
        </span>
      </div>

      {/* ── Content ───────────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="bg-card border border-border/80 p-16 text-center text-muted-foreground rounded-none font-mono uppercase tracking-widest">
          <Layers className="h-6 w-6 mx-auto mb-3 opacity-30 animate-pulse" />
          <p>Loading collab brands…</p>
        </div>
      ) : filteredBrands.length === 0 ? (
        <div className="bg-card border border-border/80 p-16 text-center rounded-none space-y-3">
          <Award className="h-8 w-8 mx-auto opacity-20 text-muted-foreground" />
          <div>
            <p className="font-bold text-foreground uppercase tracking-wide">No Collab Brands Found</p>
            <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
              {searchQuery || categoryFilter !== "all" || statusFilter !== "all"
                ? "Try adjusting your filters."
                : "Click \"Add Brand\" to create your first entry."}
            </p>
          </div>
          {(searchQuery || categoryFilter !== "all" || statusFilter !== "all") && (
            <button
              onClick={() => { setSearchQuery(""); setCategoryFilter("all"); setStatusFilter("all"); }}
              className="text-[11px] font-mono text-muted-foreground hover:text-foreground underline underline-offset-4 cursor-pointer uppercase"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : viewMode === "table" ? (
        // ── Table View ──────────────────────────────────────────────────────
        <div className="bg-card border border-border/80 rounded-none overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/80 bg-secondary/30 text-muted-foreground uppercase font-mono text-[10px]">
                  <th className="py-3 px-4 w-28">Logo</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-center">Order</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredBrands.map((b) => (
                  <tr
                    key={b.id}
                    className={cn(
                      "transition-colors",
                      deleteConfirmId === b.id
                        ? "bg-rose-50/50 dark:bg-rose-950/20"
                        : "hover:bg-secondary/30"
                    )}
                  >
                    {/* Logo */}
                    <td className="py-3 px-4">
                      <div className="h-10 w-24 bg-slate-950 border border-border/80 flex items-center justify-center p-2 rounded-none">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={b.logo_url}
                          alt={b.name}
                          className="h-6 max-w-full object-contain filter invert contrast-200"
                          loading="lazy"
                        />
                      </div>
                    </td>

                    {/* Name */}
                    <td className="py-3 px-4">
                      <p className="font-bold text-foreground text-xs uppercase tracking-tight">{b.name}</p>
                      {b.website_url && (
                        <a
                          href={b.website_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] font-mono text-muted-foreground hover:text-foreground inline-flex items-center gap-0.5 mt-0.5 transition-colors uppercase"
                        >
                          <Globe className="h-2.5 w-2.5" /> Visit site <ExternalLink className="h-2 w-2" />
                        </a>
                      )}
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-none text-[10px] font-mono uppercase bg-secondary text-foreground border border-border/80">
                        {b.category || "Apparel"}
                      </span>
                    </td>

                    {/* Display Order */}
                    <td className="py-3 px-4 text-center font-mono text-muted-foreground">
                      {b.display_order ?? 0}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center">
                      {b.is_active !== false ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                          Active
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-none text-[10px] font-mono font-bold uppercase tracking-wider bg-secondary text-muted-foreground border border-border/80">
                          Inactive
                        </span>
                      )}
                    </td>

                    {/* Actions - Uniform h-7 w-7 */}
                    <td className="py-3 px-4 text-right">
                      {deleteConfirmId === b.id ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <span className="text-[10px] font-mono text-rose-600 dark:text-rose-400 font-bold uppercase">Confirm?</span>
                          <button
                            onClick={() => handleDeleteBrand(b.id!)}
                            className="h-7 px-2.5 text-[10px] font-mono font-bold uppercase bg-rose-600 hover:bg-rose-700 text-white transition rounded-none cursor-pointer flex items-center justify-center"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="h-7 px-2.5 text-[10px] font-mono font-bold uppercase border border-border text-foreground hover:bg-secondary transition rounded-none cursor-pointer flex items-center justify-center"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditModal(b)}
                            className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/80 transition rounded-none cursor-pointer flex items-center justify-center"
                            title="Edit brand"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(b.id ?? null)}
                            className="h-7 w-7 text-muted-foreground hover:text-rose-600 hover:bg-rose-50 border border-border/80 transition rounded-none cursor-pointer flex items-center justify-center"
                            title="Delete brand"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        // ── Grid View ───────────────────────────────────────────────────────
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredBrands.map((b) => (
            <div
              key={b.id}
              className="bg-card border border-border/80 rounded-none p-4 flex flex-col gap-3 hover:border-foreground/40 transition group shadow-xs"
            >
              {/* High Contrast Logo Frame */}
              <div className="h-16 bg-slate-950 border border-border/80 rounded-none flex items-center justify-center p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.logo_url}
                  alt={b.name}
                  className="h-8 max-w-full object-contain filter invert contrast-200"
                  loading="lazy"
                />
              </div>

              {/* Info */}
              <div className="space-y-1 flex-1">
                <p className="text-xs font-bold text-foreground uppercase tracking-tight leading-tight truncate">{b.name}</p>
                <p className="text-[10px] font-mono text-muted-foreground uppercase">{b.category || "Apparel"}</p>
              </div>

              {/* Status + Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-border/60">
                <span
                  className={cn(
                    "text-[9px] px-2 py-0.5 font-mono font-bold uppercase tracking-wider rounded-none border",
                    b.is_active !== false
                      ? "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                      : "bg-secondary text-muted-foreground border-border/80"
                  )}
                >
                  {b.is_active !== false ? "Live" : "Off"}
                </span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={() => handleOpenEditModal(b)}
                    className="h-6 w-6 text-muted-foreground hover:text-foreground border border-border/80 flex items-center justify-center rounded-none cursor-pointer"
                    title="Edit"
                  >
                    <Edit2 className="h-3 w-3" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${b.name}"?`)) handleDeleteBrand(b.id!);
                    }}
                    className="h-6 w-6 text-muted-foreground hover:text-rose-600 border border-border/80 flex items-center justify-center rounded-none cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal ──────────────────────────────────────────────────────────────── */}
      <AdminCollabBrandModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        brand={selectedBrand}
        onSave={handleSaveBrand}
      />
    </div>
  );
}
