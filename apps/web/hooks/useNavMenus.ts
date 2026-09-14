"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { megaMenus as fallbackMenus, MegaMenu } from "@/data/menu";

type ApiNavigationMenu = Omit<MegaMenu, "id"> & {
  id: string | number;
  slug?: string;
  is_accent?: boolean;
};

const normalizeMenu = (menu: ApiNavigationMenu): MegaMenu => ({
  ...menu,
  id: menu.slug || String(menu.id),
  accent: menu.accent ?? menu.is_accent ?? false,
  columns: Array.isArray(menu.columns) ? menu.columns : [],
});

export const useNavMenus = () => {
  return useQuery({
    queryKey: ["nav-menus"],
    queryFn: async () => {
      try {
        const res = await api.get<{ success: boolean; data: ApiNavigationMenu[] }>("/navigation-menu");
        if (res.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
          return res.data.data.map(normalizeMenu);
        }
      } catch (err) {
        console.warn("Using fallback navigation menus:", err);
      }
      return fallbackMenus;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });
};

export const useAdminNavMenus = () => {
  return useQuery({
    queryKey: ["admin-nav-menus"],
    queryFn: async () => {
      const res = await api.get<{ success: boolean; data: (MegaMenu & { id: number; position: number; is_active: boolean; is_accent?: boolean; target_type?: string; target_value?: string })[] }>("/navigation-menu/admin");
      return res.data.data;
    },
  });
};

export const useCreateNavMenu = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => api.post("/navigation-menu", body).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nav-menus"] });
      queryClient.invalidateQueries({ queryKey: ["admin-nav-menus"] });
    },
  });
};

export const useUpdateNavMenu = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: number; [key: string]: unknown }) =>
      api.patch(`/navigation-menu/${id}`, body).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nav-menus"] });
      queryClient.invalidateQueries({ queryKey: ["admin-nav-menus"] });
    },
  });
};

export const useDeleteNavMenu = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/navigation-menu/${id}`).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nav-menus"] });
      queryClient.invalidateQueries({ queryKey: ["admin-nav-menus"] });
    },
  });
};

export const useReorderNavMenus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: { id: number; position: number }[]) =>
      api.patch("/navigation-menu/reorder", { items }).then((r) => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["nav-menus"] });
      queryClient.invalidateQueries({ queryKey: ["admin-nav-menus"] });
    },
  });
};
