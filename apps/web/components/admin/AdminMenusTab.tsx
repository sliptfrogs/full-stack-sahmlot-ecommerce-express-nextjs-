"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  Loader2,
  CheckCircle2,
  X,
  ExternalLink,
  Layers,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  useAdminNavMenus,
  useCreateNavMenu,
  useUpdateNavMenu,
  useDeleteNavMenu,
  useReorderNavMenus,
} from "@/hooks/useNavMenus";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AdminMenusTab() {
  const { data: menus, isLoading, refetch } = useAdminNavMenus();
  const createNavMenu = useCreateNavMenu();
  const updateNavMenu = useUpdateNavMenu();
  const deleteNavMenu = useDeleteNavMenu();
  const reorderNavMenus = useReorderNavMenus();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<any>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Form states
  const [label, setLabel] = useState("");
  const [to, setTo] = useState("");
  const [targetType, setTargetType] = useState<
    "route" | "category" | "collection" | "brand"
  >("route");
  const [targetValue, setTargetValue] = useState("");
  const [isAccent, setIsAccent] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Column builder states
  const [columns, setColumns] = useState<
    { heading: string; links: { label: string; to: string }[] }[]
  >([]);

  const handleOpenCreate = () => {
    setEditingMenu(null);
    setLabel("");
    setTo("/clothing/men");
    setTargetType("route");
    setTargetValue("");
    setIsAccent(false);
    setIsActive(true);
    setColumns([
      {
        heading: "Featured",
        links: [{ label: "Shop Men", to: "/clothing/men" }],
      },
    ]);
    setModalOpen(true);
  };

  const handleOpenEdit = (menu: any) => {
    setEditingMenu(menu);
    setLabel(menu.label || "");
    setTo(menu.to || "/clothing/men");
    setTargetType(menu.target_type || "route");
    setTargetValue(menu.target_value || "");
    setIsAccent(!!menu.is_accent);
    setIsActive(menu.is_active !== false);
    setColumns(menu.columns || []);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;

    let computedTo = to.trim();
    if (targetType === "category" && targetValue) {
      const normalized = targetValue.replace(/^\/+|\/+$/g, "");
      computedTo = /^(men|women)(\/|$)/.test(normalized)
        ? `/clothing/${normalized}`
        : `/clothing/men/${normalized}`;
    } else if (targetType === "collection" && targetValue) {
      computedTo = `/clothing/men?collection=${targetValue}`;
    } else if (targetType === "brand" && targetValue) {
      computedTo = `/clothing/men?brand=${targetValue}`;
    }

    const payload = {
      label: label.trim(),
      to: computedTo,
      target_type: targetType,
      target_value: targetValue.trim() || null,
      is_accent: isAccent,
      is_active: isActive,
      columns,
    };

    if (editingMenu) {
      updateNavMenu.mutate(
        { id: editingMenu.id, ...payload },
        {
          onSuccess: () => {
            setModalOpen(false);
            refetch();
          },
        },
      );
    } else {
      createNavMenu.mutate(payload, {
        onSuccess: () => {
          setModalOpen(false);
          refetch();
        },
      });
    }
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    if (!menus) return;
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= menus.length) return;

    const updated = [...menus];
    const temp = updated[index];
    updated[index] = updated[newIndex];
    updated[newIndex] = temp;

    const reorderedItems = updated.map((m, idx) => ({
      id: m.id,
      position: idx + 1,
    }));
    reorderNavMenus.mutate(reorderedItems, {
      onSuccess: () => refetch(),
    });
  };

  const handleDelete = (id: number) => {
    deleteNavMenu.mutate(id, {
      onSuccess: () => {
        setDeleteConfirmId(null);
        refetch();
      },
    });
  };

  const addColumn = () => {
    setColumns([
      ...columns,
      {
        heading: "New Section",
        links: [{ label: "Link Item", to: "/clothing/men" }],
      },
    ]);
  };

  const removeColumn = (colIdx: number) => {
    setColumns(columns.filter((_, idx) => idx !== colIdx));
  };

  const updateColumnHeading = (colIdx: number, heading: string) => {
    const updated = [...columns];
    updated[colIdx].heading = heading;
    setColumns(updated);
  };

  const addLinkToColumn = (colIdx: number) => {
    const updated = [...columns];
    updated[colIdx].links.push({ label: "New Item", to: "/clothing/men" });
    setColumns(updated);
  };

  const removeLinkFromColumn = (colIdx: number, linkIdx: number) => {
    const updated = [...columns];
    updated[colIdx].links = updated[colIdx].links.filter(
      (_, idx) => idx !== linkIdx,
    );
    setColumns(updated);
  };

  const updateLinkInColumn = (
    colIdx: number,
    linkIdx: number,
    field: "label" | "to",
    val: string,
  ) => {
    const updated = [...columns];
    updated[colIdx].links[linkIdx][field] = val;
    setColumns(updated);
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="h-7 w-7 animate-spin text-muted-foreground mb-3" />
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
          Loading navigation menus…
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground block mb-0.5">
            Storefront System
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-foreground uppercase tracking-tight">
            Navigation Menu Management
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Configure header navigation menus, mega-menu columns, sub-links, and
            target routing.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          className="rounded-none h-10 px-5 text-xs font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90 shadow-2xs gap-2"
        >
          <Plus className="h-4 w-4" /> Add Menu Item
        </Button>
      </div>

      {/* Menu Tree List */}
      <div className="border border-border/80 bg-card rounded-none overflow-hidden divide-y divide-border/80">
        {!menus || menus.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground text-xs">
            No navigation menus created. Click "Add Menu Item" to get started.
          </div>
        ) : (
          menus.map((menu, index) => {
            const isExpanded = expandedId === menu.id;
            const subCount =
              menu.columns?.reduce(
                (acc: number, c: any) => acc + (c.links?.length || 0),
                0,
              ) || 0;

            return (
              <div key={menu.id} className="bg-card transition-colors">
                <div className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-secondary/30">
                  {/* Left Info */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleMove(index, "up")}
                        disabled={index === 0 || reorderNavMenus.isPending}
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleMove(index, "down")}
                        disabled={
                          index === menus.length - 1 ||
                          reorderNavMenus.isPending
                        }
                        className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-30 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="font-mono text-xs font-bold text-muted-foreground w-6">
                      #{menu.position || index + 1}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground uppercase tracking-tight">
                          {menu.label}
                        </span>
                        {(menu.is_accent || menu.accent) && (
                          <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest bg-rose-500/15 text-rose-600 rounded-none border border-rose-500/30">
                            Accent
                          </span>
                        )}
                        <span
                          className={cn(
                            "px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-widest border rounded-none",
                            menu.is_active !== false
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                              : "bg-secondary text-muted-foreground border-border",
                          )}
                        >
                          {menu.is_active !== false ? "Active" : "Disabled"}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-muted-foreground mt-0.5 truncate flex items-center gap-1">
                        <ExternalLink className="h-3 w-3 shrink-0" /> {menu.to}
                        <span className="ml-2 font-sans font-normal text-muted-foreground/70">
                          ({menu.columns?.length || 0} sections, {subCount}{" "}
                          sub-links)
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : menu.id)}
                      className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider border border-border/80 hover:bg-secondary text-foreground flex items-center gap-1 rounded-none cursor-pointer"
                    >
                      Sub-links{" "}
                      {isExpanded ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </button>

                    <button
                      onClick={() => handleOpenEdit(menu)}
                      className="p-1.5 border border-border/80 hover:bg-secondary text-foreground rounded-none cursor-pointer"
                      title="Edit Menu"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>

                    {deleteConfirmId === menu.id ? (
                      <div className="flex items-center gap-1 bg-rose-500/10 p-1 border border-rose-500/30">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 px-1">
                          Delete?
                        </span>
                        <button
                          onClick={() => handleDelete(menu.id)}
                          className="px-2 py-0.5 text-[10px] font-bold bg-rose-600 text-white rounded-none cursor-pointer"
                        >
                          Yes
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-0.5 text-[10px] font-bold border border-border text-foreground rounded-none cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(menu.id)}
                        className="p-1.5 border border-rose-500/30 hover:bg-rose-500/10 text-rose-600 rounded-none cursor-pointer"
                        title="Delete Menu"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Sub-menu Columns Drawer */}
                {isExpanded && (
                  <div className="p-4 bg-secondary/20 border-t border-border/60 space-y-4 text-xs">
                    <h4 className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      Sub-Menu Columns & Links Hierarchy
                    </h4>

                    {!menu.columns || menu.columns.length === 0 ? (
                      <p className="text-muted-foreground italic">
                        No sub-menu items configured for this menu.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {menu.columns.map((col: any, cIdx: number) => (
                          <div
                            key={cIdx}
                            className="bg-card border border-border/80 p-3 space-y-2 rounded-none"
                          >
                            <h5 className="font-bold uppercase tracking-wider text-foreground border-b border-border/60 pb-1.5">
                              {col.heading}
                            </h5>
                            <ul className="space-y-1 font-mono text-[11px] text-muted-foreground">
                              {col.links?.map((lnk: any, lIdx: number) => (
                                <li
                                  key={lIdx}
                                  className="flex items-center justify-between gap-2"
                                >
                                  <span className="text-foreground font-semibold">
                                    {lnk.label}
                                  </span>
                                  <span className="text-muted-foreground/70 truncate max-w-[120px]">
                                    {lnk.to}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Modal Form Dialog */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-background border border-border/80 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl rounded-none">
            <div className="flex items-center justify-between border-b border-border/80 pb-4">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground">
                  Navigation Editor
                </span>
                <h3 className="font-serif text-xl font-extrabold uppercase text-foreground">
                  {editingMenu
                    ? "Edit Navigation Menu"
                    : "Create Navigation Menu"}
                </h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    Menu Label *
                  </label>
                  <input
                    required
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="e.g. Men, Outerwear, Resort '25"
                    className="w-full bg-background border border-border/80 px-3 py-2 text-xs text-foreground focus:outline-none focus:border-foreground rounded-none"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    Target Route URL *
                  </label>
                  <input
                    required
                    type="text"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="e.g. /clothing/men"
                    className="w-full bg-background border border-border/80 px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-foreground rounded-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    Link Target Type
                  </label>
                  <select
                    value={targetType}
                    onChange={(e) => setTargetType(e.target.value as any)}
                    className="w-full bg-background border border-border/80 px-3 py-2 text-xs font-bold uppercase tracking-wider text-foreground focus:outline-none focus:border-foreground rounded-none cursor-pointer"
                  >
                    <option value="route">Custom Route</option>
                    <option value="category">Category</option>
                    <option value="collection">Collection</option>
                    <option value="brand">Brand</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-widest text-muted-foreground mb-1">
                    Target Slug / Identifier
                  </label>
                  <input
                    type="text"
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    placeholder="e.g. men, resort-25, nike"
                    className="w-full bg-background border border-border/80 px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-foreground rounded-none"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-1 border-t border-border/60">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded-none h-4 w-4 accent-foreground cursor-pointer"
                  />
                  <span className="font-bold uppercase tracking-wider text-foreground">
                    Menu Active
                  </span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAccent}
                    onChange={(e) => setIsAccent(e.target.checked)}
                    className="rounded-none h-4 w-4 accent-foreground cursor-pointer"
                  />
                  <span className="font-bold uppercase tracking-wider text-rose-600">
                    Accent Highlight (e.g. Sale)
                  </span>
                </label>
              </div>

              {/* Column Builder */}
              <div className="border-t border-border/60 pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    Sub-Menu Columns & Links Builder
                  </span>
                  <button
                    type="button"
                    onClick={addColumn}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-secondary text-foreground text-[10px] font-bold uppercase tracking-wider hover:bg-secondary/80 border border-border/80 rounded-none cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Add Section
                  </button>
                </div>

                <div className="space-y-4 max-h-[250px] overflow-y-auto pr-1">
                  {columns.map((col, cIdx) => (
                    <div
                      key={cIdx}
                      className="bg-secondary/20 border border-border/80 p-3 space-y-3 rounded-none"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={col.heading}
                          onChange={(e) =>
                            updateColumnHeading(cIdx, e.target.value)
                          }
                          placeholder="Section Heading (e.g. Tops)"
                          className="bg-background border border-border/80 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-foreground focus:outline-none focus:border-foreground rounded-none flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => removeColumn(cIdx)}
                          className="text-rose-600 hover:text-rose-700 p-1 cursor-pointer"
                          title="Remove Section"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="space-y-2 pl-2 border-l-2 border-border/80">
                        {col.links.map((lnk, lIdx) => (
                          <div key={lIdx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={lnk.label}
                              onChange={(e) =>
                                updateLinkInColumn(
                                  cIdx,
                                  lIdx,
                                  "label",
                                  e.target.value,
                                )
                              }
                              placeholder="Link Label"
                              className="bg-background border border-border/80 px-2 py-1 text-xs text-foreground focus:outline-none focus:border-foreground rounded-none flex-1"
                            />
                            <input
                              type="text"
                              value={lnk.to}
                              onChange={(e) =>
                                updateLinkInColumn(
                                  cIdx,
                                  lIdx,
                                  "to",
                                  e.target.value,
                                )
                              }
                              placeholder="Target URL (/clothing/...)"
                              className="bg-background border border-border/80 px-2 py-1 text-xs font-mono text-foreground focus:outline-none focus:border-foreground rounded-none flex-1"
                            />
                            <button
                              type="button"
                              onClick={() => removeLinkFromColumn(cIdx, lIdx)}
                              className="text-muted-foreground hover:text-rose-600 p-1 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addLinkToColumn(cIdx)}
                          className="text-[10px] font-bold uppercase tracking-wider text-foreground hover:underline cursor-pointer pt-1"
                        >
                          + Add Sub-Link
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 border-t border-border/80 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  className="rounded-none h-10 px-5 text-xs font-bold uppercase tracking-widest border-border/80"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createNavMenu.isPending || updateNavMenu.isPending}
                  className="rounded-none h-10 px-6 text-xs font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90"
                >
                  {createNavMenu.isPending || updateNavMenu.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : editingMenu ? (
                    "Save Changes"
                  ) : (
                    "Create Menu"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
