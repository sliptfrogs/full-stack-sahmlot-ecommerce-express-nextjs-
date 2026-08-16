import { QueryTypes } from 'sequelize';

const ROOTS = [
  { name: 'Men', slug: 'men' },
  { name: 'Women', slug: 'women' },
];

const CHILDREN = {
  men: [
    ['Shirts', 'shirts'],
    ['T-Shirts', 't-shirts'],
    ['Pants', 'pants'],
    ['Jackets', 'jackets'],
    ['Shorts', 'shorts'],
    ['Tops', 'tops'],
  ],
  women: [
    ['Dresses', 'dresses'],
    ['Tops', 'tops'],
    ['Skirts', 'skirts'],
    ['Pants', 'pants'],
    ['Jackets', 'jackets'],
    ['Shorts', 'shorts'],
  ],
};

export const up = async (sequelize) => {
  await sequelize.transaction(async (transaction) => {
    await sequelize.query(
      `
        ALTER TABLE category_tbs ADD COLUMN IF NOT EXISTS parent_id INTEGER;
        ALTER TABLE category_tbs ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
        ALTER TABLE category_tbs ALTER COLUMN main_category TYPE VARCHAR(255) USING main_category::text;
        ALTER TABLE category_tbs ALTER COLUMN subcategory TYPE VARCHAR(255) USING subcategory::text;
        ALTER TABLE category_tbs ALTER COLUMN slug SET NOT NULL;

        DO $$ BEGIN
          ALTER TABLE category_tbs
            ADD CONSTRAINT category_tbs_parent_id_fkey
            FOREIGN KEY (parent_id) REFERENCES category_tbs(id)
            ON UPDATE CASCADE ON DELETE RESTRICT;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$;

        CREATE UNIQUE INDEX IF NOT EXISTS category_tbs_root_slug_unique
          ON category_tbs (slug) WHERE parent_id IS NULL AND is_active = TRUE;
        CREATE UNIQUE INDEX IF NOT EXISTS category_tbs_parent_slug_unique
          ON category_tbs (parent_id, slug) WHERE parent_id IS NOT NULL;
        CREATE INDEX IF NOT EXISTS category_tbs_parent_active_idx
          ON category_tbs (parent_id, is_active);

        CREATE TABLE IF NOT EXISTS category_migration_audit (
          product_id INTEGER PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
          reason TEXT NOT NULL,
          legacy_category_id INTEGER,
          legacy_main_category VARCHAR(255),
          legacy_subcategory VARCHAR(255),
          recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `,
      { transaction },
    );

    // Existing flat categories remain available for audit/history but are hidden
    // from production category trees after canonical roots/children are created.
    await sequelize.query(
      `UPDATE category_tbs SET is_active = FALSE WHERE parent_id IS NULL`,
      { transaction },
    );

    const rootIds = {};
    for (const root of ROOTS) {
      const existing = await sequelize.query(
        `SELECT id FROM category_tbs WHERE parent_id IS NULL AND slug = :slug ORDER BY id LIMIT 1`,
        {
          replacements: { slug: root.slug },
          type: QueryTypes.SELECT,
          transaction,
        },
      );
      if (existing[0]) {
        rootIds[root.slug] = existing[0].id;
        await sequelize.query(
          `UPDATE category_tbs
             SET name = :name, is_active = TRUE, main_category = NULL,
                 subcategory = NULL, updated_at = NOW()
           WHERE id = :id`,
          { replacements: { ...root, id: existing[0].id }, transaction },
        );
      } else {
        const inserted = await sequelize.query(
          `INSERT INTO category_tbs
             (name, slug, parent_id, is_active, main_category, subcategory, created_at, updated_at)
           VALUES (:name, :slug, NULL, TRUE, NULL, NULL, NOW(), NOW())
           RETURNING id`,
          { replacements: root, type: QueryTypes.INSERT, transaction },
        );
        rootIds[root.slug] = inserted[0][0].id;
      }
    }

    for (const [rootSlug, children] of Object.entries(CHILDREN)) {
      for (const [name, slug] of children) {
        await sequelize.query(
          `INSERT INTO category_tbs
             (name, slug, parent_id, is_active, main_category, subcategory, created_at, updated_at)
           VALUES (:name, :slug, :parentId, TRUE, NULL, NULL, NOW(), NOW())
           ON CONFLICT (parent_id, slug) WHERE parent_id IS NOT NULL
           DO UPDATE SET name = EXCLUDED.name, is_active = TRUE, updated_at = NOW()`,
          {
            replacements: { name, slug, parentId: rootIds[rootSlug] },
            transaction,
          },
        );
      }
    }

    const menuUpdates = [
      {
        slug: 'clothing',
        to: '/clothing/men',
        columns: [
          {
            heading: 'Men',
            links: [{ label: 'Shop Men', to: '/clothing/men' }],
          },
          {
            heading: 'Women',
            links: [{ label: 'Shop Women', to: '/clothing/women' }],
          },
        ],
      },
      {
        slug: 'new',
        to: '/clothing/men?badge=New',
        columns: [
          {
            heading: 'New In',
            links: [
              { label: 'New for Men', to: '/clothing/men?badge=New' },
              { label: 'New for Women', to: '/clothing/women?badge=New' },
            ],
          },
        ],
      },
      {
        slug: 'men',
        to: '/clothing/men',
        columns: [
          {
            heading: 'Shop Men',
            links: [
              { label: 'All Men', to: '/clothing/men' },
              ...CHILDREN.men.map(([label, slug]) => ({
                label,
                to: `/clothing/men/${slug}`,
              })),
            ],
          },
        ],
      },
      {
        slug: 'women',
        to: '/clothing/women',
        columns: [
          {
            heading: 'Shop Women',
            links: [
              { label: 'All Women', to: '/clothing/women' },
              ...CHILDREN.women.map(([label, slug]) => ({
                label,
                to: `/clothing/women/${slug}`,
              })),
            ],
          },
        ],
      },
      {
        slug: 'collections',
        to: '/clothing/men',
        columns: [
          {
            heading: 'Shop Collections',
            links: [
              { label: 'Men', to: '/clothing/men' },
              { label: 'Women', to: '/clothing/women' },
            ],
          },
        ],
      },
      {
        slug: 'sale',
        to: '/clothing/men?badge=Sale',
        columns: [
          {
            heading: 'Sale',
            links: [
              { label: 'Men Sale', to: '/clothing/men?badge=Sale' },
              { label: 'Women Sale', to: '/clothing/women?badge=Sale' },
            ],
          },
        ],
      },
    ];

    for (const menu of menuUpdates) {
      await sequelize.query(
        `UPDATE navigation_menu_tb
            SET "to" = :to,
                columns = CAST(:columns AS JSONB),
                feature = NULL,
                "updatedAt" = NOW()
          WHERE slug = :slug`,
        {
          replacements: {
            slug: menu.slug,
            to: menu.to,
            columns: JSON.stringify(menu.columns),
          },
          transaction,
        },
      );
    }

    // The only live legacy product is safely inferable as Men → T-Shirts:
    // its explicit MEN value, `tees` subtype, and title all agree.
    await sequelize.query(
      `UPDATE products p
          SET category_id = child.id,
              main_category = 'men',
              subcategory = 't-shirts',
              updated_at = NOW()
         FROM category_tbs child
        WHERE child.parent_id = :menId
          AND child.slug = 't-shirts'
          AND p.deleted_at IS NULL
          AND LOWER(COALESCE(p.main_category, '')) = 'men'
          AND LOWER(COALESCE(p.subcategory, '')) IN ('tees', 't-shirts')`,
      { replacements: { menId: rootIds.men }, transaction },
    );

    // Preserve every unresolved historical row and its original signals for a
    // human-assisted migration; never guess a gender for ambiguous products.
    await sequelize.query(
      `INSERT INTO category_migration_audit
         (product_id, reason, legacy_category_id, legacy_main_category,
          legacy_subcategory, recorded_at)
       SELECT p.id,
              'No reliable Men/Women child relationship could be inferred',
              p.category_id, p.main_category, p.subcategory, NOW()
         FROM products p
         JOIN category_tbs c ON c.id = p.category_id
        WHERE c.parent_id IS NULL
       ON CONFLICT (product_id) DO UPDATE SET
         reason = EXCLUDED.reason,
         legacy_category_id = EXCLUDED.legacy_category_id,
         legacy_main_category = EXCLUDED.legacy_main_category,
         legacy_subcategory = EXCLUDED.legacy_subcategory,
         recorded_at = EXCLUDED.recorded_at`,
      { transaction },
    );
  });
};

export const down = async () => {
  throw new Error(
    'Automatic rollback is intentionally disabled because legacy category assignments are ambiguous.',
  );
};
