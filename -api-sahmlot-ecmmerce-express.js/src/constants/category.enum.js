export const CategoryEnum = {
  NEW_IN: 'NEW_IN',
  CLOTHING: 'CLOTHING',
  MEN: 'MEN',
  WOMEN: 'WOMEN',
  COLLECTIONS: 'COLLECTIONS',
  SALE: 'SALE',
};

export const SubcategoryEnum = {
  // Tops
  TSHIRTS: 'TSHIRTS',
  POLOS: 'POLOS',
  HENLEYS: 'HENLEYS',
  KNITS: 'KNITS',
  TEES: 'TEES',

  // Shirts
  LINEN: 'LINEN',
  OXFORD: 'OXFORD',
  CAMP_COLLAR: 'CAMP_COLLAR',
  SHIRTS: 'SHIRTS',

  // Styles & Collections
  DAILY_ESSENTIALS: 'DAILY_ESSENTIALS',
  HERITAGE: 'HERITAGE',
  STREET_EDIT: 'STREET_EDIT',
  RESORT_25: 'RESORT_25',

  // New In & Highlights
  ALL_NEW: 'ALL_NEW',
  NEW_TOPS: 'NEW_TOPS',
  NEW_SHIRTS: 'NEW_SHIRTS',
  NEW_POLOS: 'NEW_POLOS',
  BESTSELLERS: 'BESTSELLERS',
  LIMITED_EDITIONS: 'LIMITED_EDITIONS',

  // Men / Women / Sale
  ALL_MEN: 'ALL_MEN',
  ALL_WOMEN: 'ALL_WOMEN',
  ALL_SALE: 'ALL_SALE',
  UP_TO_30_OFF: 'UP_TO_30_OFF',
};

export const CATEGORY_MENU_HIERARCHY = {
  [CategoryEnum.NEW_IN]: {
    id: 'new',
    label: 'New In',
    to: '/clothing/new',
    subcategories: [
      SubcategoryEnum.ALL_NEW,
      SubcategoryEnum.NEW_TOPS,
      SubcategoryEnum.NEW_SHIRTS,
      SubcategoryEnum.NEW_POLOS,
      SubcategoryEnum.BESTSELLERS,
      SubcategoryEnum.LIMITED_EDITIONS,
      SubcategoryEnum.RESORT_25,
    ],
  },
  [CategoryEnum.CLOTHING]: {
    id: 'clothing',
    label: 'Clothing',
    to: '/clothing',
    sections: {
      Tops: [
        SubcategoryEnum.TSHIRTS,
        SubcategoryEnum.POLOS,
        SubcategoryEnum.HENLEYS,
        SubcategoryEnum.KNITS,
      ],
      Shirts: [
        SubcategoryEnum.LINEN,
        SubcategoryEnum.OXFORD,
        SubcategoryEnum.CAMP_COLLAR,
      ],
      'Shop By Style': [
        SubcategoryEnum.DAILY_ESSENTIALS,
        SubcategoryEnum.HERITAGE,
        SubcategoryEnum.STREET_EDIT,
      ],
    },
  },
  [CategoryEnum.MEN]: {
    id: 'men',
    label: 'Men',
    to: '/clothing/men',
    sections: {
      'Shop Men': [
        SubcategoryEnum.ALL_MEN,
        SubcategoryEnum.TEES,
        SubcategoryEnum.SHIRTS,
        SubcategoryEnum.POLOS,
      ],
      'By Collection': [
        SubcategoryEnum.HERITAGE,
        SubcategoryEnum.RESORT_25,
        SubcategoryEnum.DAILY_ESSENTIALS,
      ],
    },
  },
  [CategoryEnum.WOMEN]: {
    id: 'women',
    label: 'Women',
    to: '/clothing/women',
    sections: {
      'Shop Women': [
        SubcategoryEnum.ALL_WOMEN,
        SubcategoryEnum.TEES,
        SubcategoryEnum.KNITS,
      ],
      'By Collection': [
        SubcategoryEnum.DAILY_ESSENTIALS,
        SubcategoryEnum.RESORT_25,
      ],
    },
  },
  [CategoryEnum.COLLECTIONS]: {
    id: 'collections',
    label: 'Collections',
    to: '/clothing/collections',
    subcategories: [
      SubcategoryEnum.DAILY_ESSENTIALS,
      SubcategoryEnum.HERITAGE,
      SubcategoryEnum.RESORT_25,
      SubcategoryEnum.STREET_EDIT,
    ],
  },
  [CategoryEnum.SALE]: {
    id: 'sale',
    label: 'Sale',
    to: '/clothing/sale',
    subcategories: [SubcategoryEnum.ALL_SALE, SubcategoryEnum.UP_TO_30_OFF],
  },
};
