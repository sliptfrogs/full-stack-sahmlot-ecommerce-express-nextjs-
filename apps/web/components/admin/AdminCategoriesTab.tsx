"use client";

import { useMemo, useState } from "react";
import { Edit2, Loader2, Plus, Tag, Trash2, X } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import type { ApiCategory } from "@/hooks/useCategories";

type ChildWithParent = ApiCategory & {
  parent: Pick<ApiCategory, "id" | "name" | "slug">;
};

const requestErrorMessage = (error: unknown, fallback: string) => {
  const candidate = error as {
    response?: { data?: { message?: string } };
    message?: string;
  };
  return candidate.response?.data?.message || candidate.message || fallback;
};

export default function AdminCategoriesTab() {
  const queryClient = useQueryClient();
  const treeQuery = useQuery({
    queryKey: ["admin-category-tree"],
    queryFn: () =>
      api
        .get<{ success: boolean; data: ApiCategory[] }>("/category/tree")
        .then((response) => response.data.data),
  });

  const roots = useMemo(() => treeQuery.data ?? [], [treeQuery.data]);
  const children = useMemo<ChildWithParent[]>(
    () =>
      roots.flatMap((root) =>
        (root.children ?? []).map((child) => ({
          ...child,
          parent: { id: root.id, name: root.name, slug: root.slug },
        })),
      ),
    [roots],
  );

  const invalidateCategories = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin-category-tree"] }),
      queryClient.invalidateQueries({ queryKey: ["category-tree"] }),
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] }),
      queryClient.invalidateQueries({ queryKey: ["product-facets"] }),
    ]);
  };

  const saveCategory = useMutation({
    mutationFn: async ({
      id,
      ...body
    }: {
      id?: number;
      category_name: string;
      slug: string;
      parent_id: number;
    }) =>
      id
        ? api.patch(`/category/${id}`, body).then((response) => response.data)
        : api.post("/category", body).then((response) => response.data),
    onSuccess: invalidateCategories,
  });

  const deleteCategory = useMutation({
    mutationFn: (id: number) =>
      api.delete(`/category/${id}`).then((response) => response.data),
    onSuccess: invalidateCategories,
  });

  const [editing, setEditing] = useState<ChildWithParent | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [parentId, setParentId] = useState<number | string>("");
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setParentId(roots[0]?.id ?? "");
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (category: ChildWithParent) => {
    setEditing(category);
    setName(category.name);
    setSlug(category.slug);
    setParentId(category.parent.id);
    setError(null);
    setModalOpen(true);
  };

  const updateName = (value: string) => {
    setName(value);
    if (!editing) {
      setSlug(
        value
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
      );
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!name.trim() || !slug.trim() || !Number(parentId)) {
      setError("Parent, name, and slug are required.");
      return;
    }
    saveCategory.mutate(
      {
        ...(editing ? { id: editing.id } : {}),
        category_name: name.trim(),
        slug: slug.trim(),
        parent_id: Number(parentId),
      },
      {
        onSuccess: () => setModalOpen(false),
        onError: (requestError: unknown) =>
          setError(requestErrorMessage(requestError, "Failed to save category.")),
      },
    );
  };

  if (treeQuery.isLoading) {
    return (
      <div className="flex min-h-[350px] flex-col items-center justify-center py-20">
        <Loader2 className="mb-3 h-7 w-7 animate-spin text-muted-foreground" />
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Loading category tree…
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-xs">
      <div className="flex flex-col justify-between gap-4 border-b border-border/80 pb-5 sm:flex-row sm:items-center">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Store Taxonomy
          </span>
          <h2 className="font-serif text-2xl font-extrabold uppercase">
            Men / Women Category Tree
          </h2>
          <p className="mt-1 text-muted-foreground">
            Every product child belongs to exactly one storefront parent.
          </p>
        </div>
        <Button onClick={openCreate} className="h-10 rounded-none px-5">
          <Plus className="mr-2 h-4 w-4" /> Add Child Category
        </Button>
      </div>

      {roots.map((root) => (
        <section key={root.id} className="space-y-3">
          <div className="flex items-center justify-between border-b border-border/60 pb-2">
            <h3 className="font-serif text-lg font-bold uppercase">
              {root.name}
            </h3>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {(root.children ?? []).length} children
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {children
              .filter((category) => category.parent.id === root.id)
              .map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between border border-border/80 bg-card p-4"
                >
                  <div>
                    <p className="flex items-center gap-2 text-sm font-bold uppercase">
                      <Tag className="h-3.5 w-3.5" /> {category.name}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      /clothing/{root.slug}/{category.slug}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(category)}
                      className="border border-border p-1.5 hover:bg-secondary"
                      title="Edit child category"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    {deleteConfirmId === category.id ? (
                      <button
                        onClick={() =>
                          deleteCategory.mutate(category.id, {
                            onSuccess: () => setDeleteConfirmId(null),
                            onError: (requestError: unknown) =>
                              setError(
                                requestErrorMessage(
                                  requestError,
                                  "Category is still in use.",
                                ),
                              ),
                          })
                        }
                        className="bg-rose-600 px-2 text-[10px] font-bold text-white"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(category.id)}
                        className="border border-rose-500/30 p-1.5 text-rose-600 hover:bg-rose-500/10"
                        title="Delete child category"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </section>
      ))}

      {error && !modalOpen && (
        <p className="border border-rose-300 bg-rose-50 p-3 text-rose-700">
          {error}
        </p>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-5 border border-border bg-background p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-serif text-lg font-extrabold uppercase">
                {editing ? "Edit Child Category" : "Create Child Category"}
              </h3>
              <button onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {error && (
              <p className="border border-rose-300 bg-rose-50 p-3 text-rose-700">
                {error}
              </p>
            )}
            <form onSubmit={submit} className="space-y-4">
              <label className="block space-y-1">
                <span className="font-bold uppercase tracking-widest">
                  Main Category *
                </span>
                <CustomSelect
                  options={roots.map((root) => ({
                    value: root.id,
                    label: root.name,
                  }))}
                  value={parentId}
                  onChange={setParentId}
                  size="sm"
                  triggerClassName="h-9 rounded-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-bold uppercase tracking-widest">
                  Child Name *
                </span>
                <input
                  required
                  value={name}
                  onChange={(event) => updateName(event.target.value)}
                  className="w-full border border-border bg-background px-3 py-2"
                  placeholder="e.g. Dresses"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-bold uppercase tracking-widest">
                  Slug *
                </span>
                <input
                  required
                  value={slug}
                  onChange={(event) => setSlug(event.target.value)}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  className="w-full border border-border bg-background px-3 py-2 font-mono"
                  placeholder="dresses"
                />
              </label>
              <div className="flex justify-end gap-3 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setModalOpen(false)}
                  className="rounded-none"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saveCategory.isPending}
                  className="rounded-none"
                >
                  {saveCategory.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Save Category"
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
