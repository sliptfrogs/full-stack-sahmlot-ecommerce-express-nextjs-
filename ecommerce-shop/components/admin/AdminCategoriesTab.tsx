"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, Loader2, X, Tag } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function AdminCategoriesTab() {
  const queryClient = useQueryClient();

  const { data: categories, isLoading, refetch } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const res = await api.get<{ success: boolean; data: any[] }>("/category");
      return res.data.data;
    },
  });

  const createCategory = useMutation({
    mutationFn: (body: { category_name: string; name?: string; description?: string }) =>
      api.post("/category", body).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const updateCategory = useMutation({
    mutationFn: ({ id, ...body }: { id: number; category_name: string; name?: string; description?: string }) =>
      api.patch(`/category/${id}`, body).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const deleteCategory = useMutation({
    mutationFn: (id: number) => api.delete(`/category/${id}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<any>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOpenCreate = () => {
    setEditingCat(null);
    setName("");
    setDescription("");
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (cat: any) => {
    setEditingCat(cat);
    setName(cat.category_name || cat.name || "");
    setDescription(cat.description || "");
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const payload = {
      category_name: trimmedName,
      name: trimmedName,
      description: description.trim(),
    };

    if (editingCat) {
      updateCategory.mutate(
        { id: editingCat.id, ...payload },
        {
          onSuccess: () => {
            setModalOpen(false);
            refetch();
          },
          onError: (err: any) => {
            const msg = err?.response?.data?.message || err?.message || "Failed to update category.";
            setErrorMsg(msg);
          },
        }
      );
    } else {
      createCategory.mutate(payload, {
        onSuccess: () => {
          setModalOpen(false);
          refetch();
        },
        onError: (err: any) => {
          const msg = err?.response?.data?.message || err?.message || "Failed to create category.";
          setErrorMsg(msg);
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    deleteCategory.mutate(id, {
      onSuccess: () => {
        setDeleteConfirmId(null);
        refetch();
      },
    });
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center min-h-[350px]">
        <Loader2 className="h-7 w-7 animate-spin text-muted-foreground mb-3" />
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Loading categories…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 select-none text-xs">
      {/* Tab Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground block mb-0.5">
            Store Taxonomy
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-foreground uppercase tracking-tight">
            Categories Management
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Create, edit, and organize product categories used in storefront filters and navigation menus.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          className="rounded-none h-10 px-5 text-xs font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90 shadow-2xs gap-2"
        >
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      {/* Category Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {!categories || categories.length === 0 ? (
          <div className="col-span-full p-12 text-center text-muted-foreground text-xs border border-border/80 bg-card rounded-none">
            No categories created yet. Click "Add Category" to get started.
          </div>
        ) : (
          categories.map((cat) => {
            const catDisplayName = cat.category_name || cat.name || `Category #${cat.id}`;
            return (
              <div
                key={cat.id}
                className="bg-card border border-border/80 p-4 space-y-3 rounded-none flex flex-col justify-between hover:border-foreground/40 transition-all shadow-2xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-foreground uppercase tracking-tight flex items-center gap-2">
                      <Tag className="h-3.5 w-3.5 text-muted-foreground" /> {catDisplayName}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-muted-foreground bg-secondary px-2 py-0.5">
                      ID #{cat.id}
                    </span>
                  </div>
                  {cat.description && (
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    Slug: <strong className="text-foreground">{cat.slug || catDisplayName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}</strong>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(cat)}
                      className="p-1 border border-border/80 hover:bg-secondary text-foreground rounded-none cursor-pointer"
                      title="Edit Category"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>

                    {deleteConfirmId === cat.id ? (
                      <div className="flex items-center gap-1 bg-rose-500/10 p-1 border border-rose-500/30">
                        <button
                          onClick={() => handleDelete(cat.id)}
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
                        onClick={() => setDeleteConfirmId(cat.id)}
                        className="p-1 border border-rose-500/30 hover:bg-rose-500/10 text-rose-600 rounded-none cursor-pointer"
                        title="Delete Category"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-background border border-border/80 w-full max-w-md p-6 space-y-5 shadow-2xl rounded-none">
            <div className="flex items-center justify-between border-b border-border/80 pb-3">
              <h3 className="font-serif text-lg font-extrabold uppercase text-foreground">
                {editingCat ? "Edit Category" : "Create Category"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold uppercase tracking-widest text-muted-foreground mb-1">
                  Category Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tops, Outerwear, Footwear"
                  className="w-full bg-background border border-border/80 px-3 py-2 text-xs text-foreground focus:outline-none focus:border-foreground rounded-none"
                />
              </div>

              <div>
                <label className="block font-bold uppercase tracking-widest text-muted-foreground mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short summary of this category..."
                  className="w-full bg-background border border-border/80 p-3 text-xs text-foreground focus:outline-none focus:border-foreground rounded-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-border/80 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  className="rounded-none h-9 px-4 text-xs font-bold uppercase tracking-widest border-border/80"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createCategory.isPending || updateCategory.isPending}
                  className="rounded-none h-9 px-5 text-xs font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90"
                >
                  {createCategory.isPending || updateCategory.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : editingCat ? (
                    "Save Changes"
                  ) : (
                    "Create Category"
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
