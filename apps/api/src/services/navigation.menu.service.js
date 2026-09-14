import { NavigationMenu } from '../models/index.js';
import { ApiError } from '../utils/ApiError.util.js';

// Seed data to initialize navigation menus if empty
const defaultMegaMenusSeed = [
  {
    label: 'New In',
    slug: 'new',
    to: '/clothing/new',
    position: 1,
    is_accent: false,
    columns: [
      {
        heading: 'Just Dropped',
        links: [
          { label: 'All New', to: '/clothing/new' },
          { label: 'New Tops', to: '/clothing/new/tops' },
          { label: 'New Shirts', to: '/clothing/new/shirts' },
          { label: 'New Polos', to: '/clothing/new/polos' },
        ],
      },
      {
        heading: 'Highlights',
        links: [
          { label: 'Bestsellers', to: '/clothing/bestsellers' },
          { label: 'Limited Editions', to: '/clothing/limited' },
          { label: "Resort '25", to: '/clothing/collections/resort-25' },
        ],
      },
    ],
    feature: {
      title: "Resort '25",
      copy: 'Linen, light cottons, easy silhouettes.',
      cta: 'Shop the drop',
      to: '/clothing/collections/resort-25',
      image: '/assets/menu-resort.jpg',
    },
  },
  {
    label: 'Clothing',
    slug: 'clothing',
    to: '/clothing',
    position: 2,
    is_accent: false,
    columns: [
      {
        heading: 'Tops',
        links: [
          { label: 'T-shirts', to: '/clothing/tops/tees' },
          { label: 'Polos', to: '/clothing/tops/polos' },
          { label: 'Henleys', to: '/clothing/tops/henleys' },
          { label: 'Knits', to: '/clothing/tops/knits' },
        ],
      },
      {
        heading: 'Shirts',
        links: [
          { label: 'Linen', to: '/clothing/shirts/linen' },
          { label: 'Oxford', to: '/clothing/shirts/oxford' },
          { label: 'Camp Collar', to: '/clothing/shirts/camp' },
        ],
      },
    ],
    feature: {
      title: 'Daily Essentials',
      copy: "The pieces you'll actually reach for.",
      cta: 'Explore essentials',
      to: '/clothing/collections/daily-essentials',
      image: '/assets/menu-essentials.jpg',
    },
  },
  {
    label: 'Men',
    slug: 'men',
    to: '/clothing/men',
    position: 3,
    is_accent: false,
    columns: [
      {
        heading: 'Shop Men',
        links: [
          { label: 'All Men', to: '/clothing/men' },
          { label: 'Tees', to: '/clothing/men/tees' },
          { label: 'Shirts', to: '/clothing/men/shirts' },
          { label: 'Polos', to: '/clothing/men/polos' },
        ],
      },
    ],
    feature: {
      title: 'Made for Men',
      copy: 'Tailored fits, natural fibers.',
      cta: 'Shop men',
      to: '/clothing/men',
      image: '/assets/menu-men.jpg',
    },
  },
  {
    label: 'Women',
    slug: 'women',
    to: '/clothing/women',
    position: 4,
    is_accent: false,
    columns: [
      {
        heading: 'Shop Women',
        links: [
          { label: 'All Women', to: '/clothing/women' },
          { label: 'Tees', to: '/clothing/women/tees' },
          { label: 'Knits', to: '/clothing/women/knits' },
        ],
      },
    ],
    feature: {
      title: 'Soft. Easy. You.',
      copy: 'Effortless layers for every day.',
      cta: 'Shop women',
      to: '/clothing/women',
      image: '/assets/menu-women.jpg',
    },
  },
  {
    label: 'Collections',
    slug: 'collections',
    to: '/clothing/collections',
    position: 5,
    is_accent: false,
    columns: [
      {
        heading: 'Featured Collections',
        links: [
          {
            label: 'Daily Essentials',
            to: '/clothing/collections/daily-essentials',
          },
          { label: 'Heritage', to: '/clothing/collections/heritage' },
          { label: "Resort '25", to: '/clothing/collections/resort-25' },
          { label: 'Street Edit', to: '/clothing/collections/street-edit' },
        ],
      },
    ],
    feature: {
      title: "Resort '25",
      copy: 'A breezy capsule for warm days.',
      cta: 'View collection',
      to: '/clothing/collections/resort-25',
      image: '/assets/menu-resort.jpg',
    },
  },
  {
    label: 'Sale',
    slug: 'sale',
    to: '/clothing/sale',
    position: 6,
    is_accent: true,
    columns: [
      {
        heading: 'On Sale',
        links: [
          { label: 'All Sale', to: '/clothing/sale' },
          { label: 'Up to 30% Off', to: '/clothing/sale' },
        ],
      },
    ],
    feature: {
      title: 'Final markdowns',
      copy: 'Up to 30% off — while sizes last.',
      cta: 'Shop sale',
      to: '/clothing/sale',
      image: '/assets/menu-sale.jpg',
    },
  },
];

export const getNavigationMenusService = async () => {
  let menus = await NavigationMenu.findAll({
    where: { is_active: true, parent_id: null },
    order: [
      ['position', 'ASC'],
      ['id', 'ASC'],
    ],
  });

  if (menus.length === 0) {
    // Auto-seed default navigation menus
    await NavigationMenu.bulkCreate(defaultMegaMenusSeed);
    menus = await NavigationMenu.findAll({
      where: { is_active: true, parent_id: null },
      order: [
        ['position', 'ASC'],
        ['id', 'ASC'],
      ],
    });
  }

  return menus;
};

export const getAllNavigationMenusAdminService = async () => {
  let menus = await NavigationMenu.findAll({
    order: [
      ['position', 'ASC'],
      ['id', 'ASC'],
    ],
  });

  if (menus.length === 0) {
    await NavigationMenu.bulkCreate(defaultMegaMenusSeed);
    menus = await NavigationMenu.findAll({
      order: [
        ['position', 'ASC'],
        ['id', 'ASC'],
      ],
    });
  }

  return menus;
};

export const createNavigationMenuService = async (data) => {
  if (!data.label || !data.to) {
    throw new ApiError('Label and target URL (to) are required', 400);
  }

  const slug =
    data.slug || data.label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const count = await NavigationMenu.count();

  const menu = await NavigationMenu.create({
    label: data.label,
    slug,
    parent_id: data.parent_id || null,
    target_type: data.target_type || 'route',
    target_value: data.target_value || null,
    to: data.to,
    columns: data.columns || [],
    feature: data.feature || null,
    is_accent: !!data.is_accent,
    is_active: data.is_active !== false,
    position: data.position !== undefined ? data.position : count + 1,
  });

  return menu;
};

export const updateNavigationMenuService = async (id, data) => {
  const menu = await NavigationMenu.findByPk(id);
  if (!menu) throw new ApiError('Navigation menu not found', 404);

  const updatedFields = {};
  if (data.label) {
    updatedFields.label = data.label;
    if (!data.slug) {
      updatedFields.slug = data.label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }
  }
  if (data.slug) updatedFields.slug = data.slug;
  if (data.parent_id !== undefined) updatedFields.parent_id = data.parent_id;
  if (data.target_type) updatedFields.target_type = data.target_type;
  if (data.target_value !== undefined)
    updatedFields.target_value = data.target_value;
  if (data.to) updatedFields.to = data.to;
  if (data.columns !== undefined) updatedFields.columns = data.columns;
  if (data.feature !== undefined) updatedFields.feature = data.feature;
  if (data.is_accent !== undefined) updatedFields.is_accent = !!data.is_accent;
  if (data.is_active !== undefined) updatedFields.is_active = !!data.is_active;
  if (data.position !== undefined) updatedFields.position = data.position;

  await menu.update(updatedFields);
  return menu;
};

export const deleteNavigationMenuService = async (id) => {
  const menu = await NavigationMenu.findByPk(id);
  if (!menu) throw new ApiError('Navigation menu not found', 404);

  await menu.destroy();
  return { message: 'Navigation menu deleted successfully' };
};

export const reorderNavigationMenusService = async (items) => {
  if (!Array.isArray(items)) {
    throw new ApiError('Items array is required for reordering', 400);
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.id) {
      await NavigationMenu.update(
        { position: i + 1 },
        { where: { id: item.id } },
      );
    }
  }

  return { message: 'Navigation menus reordered successfully' };
};
