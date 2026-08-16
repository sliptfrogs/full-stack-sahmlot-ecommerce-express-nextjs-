// Minimal navigation used only if the database-backed navigation API is down.
export type MenuLink = { label: string; to: string; tag?: "new" | "hot" };
export type MenuColumn = { heading: string; links: MenuLink[] };
export type MegaMenu = {
  id: string;
  label: string;
  to: string;
  columns: MenuColumn[];
  feature?: {
    title: string;
    copy: string;
    cta: string;
    to: string;
    image: string;
  };
  accent?: boolean;
};

export const megaMenus: MegaMenu[] = [
  {
    id: "men",
    label: "Men",
    to: "/clothing/men",
    columns: [],
  },
  {
    id: "women",
    label: "Women",
    to: "/clothing/women",
    columns: [],
  },
];
