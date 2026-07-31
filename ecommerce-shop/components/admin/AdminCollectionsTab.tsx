"use client";

import { useState } from "react";
import { Plus, Trash2, Edit2, Loader2, X, Sparkles, Layers } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function AdminCollectionsTab() {
  const queryClient = useQueryClient();

  const { data: collectionsList, isLoading, refetch } = useQuery({
    queryKey: ["admin-collections"],
    queryFn: async () => {
      const res = await api.get<{ success: boolean; data: any[] }>("/collection");
      return res.data.data;
    },
  });

  const createCollection = useMutation({
    mutationFn: (body: { name: string; tagline?: string; image_url?: string }) =>
      api.post("/collection", body).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-collections"] });
      queryClient.invalidateQueries({ queryKey: ["collections"] });
    },
  });

  const updateCollection = useMutation({
    mutationFn: ({ id, ...body }: { id: number; name: string; tagline?: string; image_url?: string }) =>
      api.patch(`/collection/${id}`, body).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-collections"] });
      queryClient.invalidateQueries({ queryKey: ["collections"] });
    },
  });

  const deleteCollection = useMutation({
    mutationFn: (id: number) => api.delete(`/collection/${id}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-collections"] });
      queryClient.invalidateQueries({ queryKey: ["collections"] });
    },
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCol, setEditingCol] = useState<any>(null);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const handleOpenCreate = () => {
    setEditingCol(null);
    setName("");
    setTagline("");
    setImageUrl("");
    setModalOpen(true);
  };

  const handleOpenEdit = (col: any) => {
    setEditingCol(col);
    setName(col.name || "");
    setTagline(col.tagline || col.subtitle || "");
    setImageUrl(col.image_url || col.image || "");
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const generatedSlug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const payload = {
      collection_name: name.trim(),
      collection_slug: generatedSlug,
      name: name.trim(),
      slug: generatedSlug,
      tagline: tagline.trim(),
      image_url: imageUrl.trim(),
    };

    if (editingCol) {
      updateCollection.mutate(
        { id: editingCol.id, ...payload },
        {
          onSuccess: () => {
            setModalOpen(false);
            refetch();
          },
        }
      );
    } else {
      createCollection.mutate(payload, {
        onSuccess: () => {
          setModalOpen(false);
          refetch();
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    deleteCollection.mutate(id, {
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
        <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Loading collections…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-muted-foreground block mb-0.5">
            Seasonal Capsules
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-extrabold text-foreground uppercase tracking-tight">
            Collections Management
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Create and edit featured seasonal collections, lookbooks, and targeted menu capsules.
          </p>
        </div>

        <Button
          onClick={handleOpenCreate}
          className="rounded-none h-10 px-5 text-xs font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90 shadow-2xs gap-2"
        >
          <Plus className="h-4 w-4" /> Add Collection
        </Button>
      </div>

      {/* Collections Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {!collectionsList || collectionsList.length === 0 ? (
          <div className="col-span-full p-12 text-center text-muted-foreground text-xs border border-border/80 bg-card rounded-none">
            No collections created yet. Click "Add Collection" to get started.
          </div>
        ) : (
          collectionsList.map((col) => (
            <div
              key={col.id}
              className="bg-card border border-border/80 overflow-hidden rounded-none flex flex-col justify-between hover:border-foreground/40 transition-all"
            >
              {col.image_url || col.image ? (
                <div className="h-32 w-full overflow-hidden bg-secondary/30 relative border-b border-border/60">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={col.image_url || col.image}
                    alt={col.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-background/90 text-foreground font-mono text-[9px] font-bold uppercase border border-border">
                    Collection #{col.id}
                  </span>
                </div>
              ) : (
                <div className="h-20 w-full bg-secondary/40 border-b border-border/60 flex items-center justify-center text-muted-foreground">
                  <Layers className="h-6 w-6 opacity-40" />
                </div>
              )}

              <div className="p-4 space-y-2 flex-1">
                <h3 className="font-bold text-sm text-foreground uppercase tracking-tight">
                  {col.name}
                </h3>
                {col.tagline && (
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {col.tagline}
                  </p>
                )}
              </div>

              <div className="p-3 border-t border-border/60 bg-secondary/10 flex items-center justify-between text-xs">
                <span className="text-[10px] font-mono text-muted-foreground">
                  Slug: <strong className="text-foreground">{col.slug || col.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</strong>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(col)}
                    className="p-1 border border-border/80 hover:bg-secondary text-foreground rounded-none cursor-pointer"
                    title="Edit Collection"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>

                  {deleteConfirmId === col.id ? (
                    <div className="flex items-center gap-1 bg-rose-500/10 p-1 border border-rose-500/30">
                      <button
                        onClick={() => handleDelete(col.id)}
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
                      onClick={() => setDeleteConfirmId(col.id)}
                      className="p-1 border border-rose-500/30 hover:bg-rose-500/10 text-rose-600 rounded-none cursor-pointer"
                      title="Delete Collection"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-background border border-border/80 w-full max-w-md p-6 space-y-5 shadow-2xl rounded-none">
            <div className="flex items-center justify-between border-b border-border/80 pb-3">
              <h3 className="font-serif text-lg font-extrabold uppercase text-foreground">
                {editingCol ? "Edit Collection" : "Create Collection"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold uppercase tracking-widest text-muted-foreground mb-1">
                  Collection Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Resort '25, Heritage, Daily Essentials"
                  className="w-full bg-background border border-border/80 px-3 py-2 text-xs text-foreground focus:outline-none focus:border-foreground rounded-none"
                />
              </div>

              <div>
                <label className="block font-bold uppercase tracking-widest text-muted-foreground mb-1">
                  Tagline / Subtitle
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Linen, light cottons, easy silhouettes"
                  className="w-full bg-background border border-border/80 px-3 py-2 text-xs text-foreground focus:outline-none focus:border-foreground rounded-none"
                />
              </div>

              <div>
                <label className="block font-bold uppercase tracking-widest text-muted-foreground mb-1">
                  Cover Image URL
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-background border border-border/80 px-3 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-foreground rounded-none"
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
                  disabled={createCollection.isPending || updateCollection.isPending}
                  className="rounded-none h-9 px-5 text-xs font-bold uppercase tracking-widest bg-foreground text-background hover:opacity-90"
                >
                  {createCollection.isPending || updateCollection.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : editingCol ? (
                    "Save Changes"
                  ) : (
                    "Create Collection"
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
