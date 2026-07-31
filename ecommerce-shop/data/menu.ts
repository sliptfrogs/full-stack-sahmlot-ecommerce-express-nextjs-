// data/menu.ts – images are in /public/assets/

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
    id: "new",
    label: "New In",
    to: "/clothing/new",
    columns: [
      {
        heading: "Just Dropped",
        links: [
          { label: "All New", to: "/clothing/new" },
          { label: "New Tops", to: "/clothing/new/tops" },
          { label: "New Shirts", to: "/clothing/new/shirts" },
          { label: "New Polos", to: "/clothing/new/polos" },
        ],
      },
      {
        heading: "Highlights",
        links: [
          { label: "Bestsellers", to: "/clothing/bestsellers" },
          { label: "Limited Editions", to: "/clothing/limited" },
          { label: "Resort '25", to: "/clothing/collections/resort-25" },
        ],
      },
    ],
    feature: {
      title: "Resort '25",
      copy: "Linen, light cottons, easy silhouettes.",
      cta: "Shop the drop",
      to: "/clothing/collections/resort-25",
      image: "/assets/menu-resort.jpg",
    },
  },
  {
    id: "clothing",
    label: "Clothing",
    to: "/clothing",
    columns: [
      {
        heading: "Tops",
        links: [
          { label: "T-shirts", to: "/clothing/tops/tees" },
          { label: "Polos", to: "/clothing/tops/polos" },
          { label: "Henleys", to: "/clothing/tops/henleys" },
          { label: "Knits", to: "/clothing/tops/knits" },
        ],
      },
      {
        heading: "Shirts",
        links: [
          { label: "Linen", to: "/clothing/shirts/linen" },
          { label: "Oxford", to: "/clothing/shirts/oxford" },
          { label: "Camp Collar", to: "/clothing/shirts/camp" },
        ],
      },
      {
        heading: "Shop By Style",
        links: [
          {
            label: "Daily Essentials",
            to: "/clothing/collections/daily-essentials",
          },
          { label: "Heritage", to: "/clothing/collections/heritage" },
          { label: "Street Edit", to: "/clothing/collections/street-edit" },
        ],
      },
    ],
    feature: {
      title: "Daily Essentials",
      copy: "The pieces you'll actually reach for.",
      cta: "Explore essentials",
      to: "/clothing/collections/daily-essentials",
      image: "/assets/menu-essentials.jpg",
    },
  },
  {
    id: "men",
    label: "Men",
    to: "/clothing/men",
    columns: [
      {
        heading: "Shop Men",
        links: [
          { label: "All Men", to: "/clothing/men" },
          { label: "Tees", to: "/clothing/men/tees" },
          { label: "Shirts", to: "/clothing/men/shirts" },
          { label: "Polos", to: "/clothing/men/polos" },
        ],
      },
      {
        heading: "By Collection",
        links: [
          { label: "Heritage", to: "/clothing/men/collections/heritage" },
          { label: "Resort '25", to: "/clothing/men/collections/resort-25" },
          {
            label: "Daily Essentials",
            to: "/clothing/men/collections/daily-essentials",
          },
        ],
      },
    ],
    feature: {
      title: "Made for Men",
      copy: "Tailored fits, natural fibers.",
      cta: "Shop men",
      to: "/clothing/men",
      image: "/assets/menu-men.jpg",
    },
  },
  {
    id: "women",
    label: "Women",
    to: "/clothing/women",
    columns: [
      {
        heading: "Shop Women",
        links: [
          { label: "All Women", to: "/clothing/women" },
          { label: "Tees", to: "/clothing/women/tees" },
          { label: "Knits", to: "/clothing/women/knits" },
        ],
      },
      {
        heading: "By Collection",
        links: [
          {
            label: "Daily Essentials",
            to: "/clothing/women/collections/daily-essentials",
          },
          { label: "Resort '25", to: "/clothing/women/collections/resort-25" },
        ],
      },
    ],
    feature: {
      title: "Soft. Easy. You.",
      copy: "Effortless layers for every day.",
      cta: "Shop women",
      to: "/clothing/women",
      image: "/assets/menu-women.jpg",
    },
  },
  {
    id: "collections",
    label: "Collections",
    to: "/clothing/collections",
    columns: [
      {
        heading: "Collections",
        links: [
          {
            label: "Daily Essentials",
            to: "/clothing/collections/daily-essentials",
          },
          { label: "Heritage", to: "/clothing/collections/heritage" },
          { label: "Resort '25", to: "/clothing/collections/resort-25" },
          { label: "Street Edit", to: "/clothing/collections/street-edit" },
        ],
      },
    ],
    feature: {
      title: "Resort '25",
      copy: "A breezy capsule for warm days.",
      cta: "View collection",
      to: "/clothing/collections/resort-25",
      image: "/assets/menu-resort.jpg",
    },
  },
  {
    id: "sale",
    label: "Sale",
    to: "/clothing/sale",
    accent: true,
    columns: [
      {
        heading: "On Sale",
        links: [
          { label: "All Sale", to: "/clothing/sale" },
          { label: "Up to 30% Off", to: "/clothing/sale" },
        ],
      },
    ],
    feature: {
      title: "Final markdowns",
      copy: "Up to 30% off — while sizes last.",
      cta: "Shop sale",
      to: "/clothing/sale",
      image: "/assets/menu-sale.jpg",
    },
  },
];
