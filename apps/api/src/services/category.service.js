import { Op } from 'sequelize';
import { Category, Product } from '../models/index.js';
import { ApiError } from '../utils/ApiError.util.js';
import { STOREFRONT_ROOT_SLUGS } from '../constants/category.enum.js';

const normalizeSlug = (value = '') =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const categoryAttributes = [
  'id',
  'name',
  'slug',
  'parent_id',
  'is_active',
  'created_at',
  'updated_at',
];

const assertValidParent = async (parentId, options = {}) => {
  if (parentId === null || parentId === undefined || parentId === '')
    return null;

  const parent = await Category.findOne({
    where: {
      id: Number(parentId),
      parent_id: null,
      is_active: true,
      slug: { [Op.in]: STOREFRONT_ROOT_SLUGS },
    },
    transaction: options.transaction,
  });

  if (!parent) {
    throw new ApiError(
      'parent_id must reference an active Men or Women root category',
      400,
    );
  }

  return parent;
};

export const createCategoryService = async (categoryInput) => {
  const data =
    typeof categoryInput === 'string' ? { name: categoryInput } : categoryInput;
  const name = String(data.category_name || data.name || '').trim();
  const slug = normalizeSlug(data.slug || name);

  if (!name || !slug)
    throw new ApiError('Category name and slug are required', 400);

  const parent = await assertValidParent(data.parent_id);
  const parentId = parent?.id ?? null;

  if (parentId === null && !STOREFRONT_ROOT_SLUGS.includes(slug)) {
    throw new ApiError('Storefront root category must be men or women', 400);
  }

  const [category, created] = await Category.findOrCreate({
    where: { parent_id: parentId, slug },
    defaults: {
      name,
      slug,
      parent_id: parentId,
      is_active: data.is_active !== false,
      main_category: null,
      subcategory: null,
    },
  });

  if (!created)
    throw new ApiError('Category already exists under this parent', 409);
  return category;
};

export const getCategoriesService = async (query = {}) => {
  const where = {};
  if (query.active !== 'all') where.is_active = true;
  if (query.parent_id !== undefined) {
    where.parent_id =
      query.parent_id === 'null' ? null : Number(query.parent_id);
  }
  if (query.parent) {
    const parent = await resolveRootCategory(query.parent);
    where.parent_id = parent.id;
  }

  const includeChildren = query.include_children === 'true';
  return Category.findAll({
    where,
    attributes: categoryAttributes,
    include: includeChildren
      ? [
          {
            model: Category,
            as: 'children',
            where: { is_active: true },
            required: false,
            attributes: categoryAttributes,
          },
        ]
      : [],
    order: includeChildren
      ? [
          ['name', 'ASC'],
          [{ model: Category, as: 'children' }, 'name', 'ASC'],
        ]
      : [['name', 'ASC']],
  });
};

export const getCategoryTreeService = async () =>
  Category.findAll({
    where: {
      parent_id: null,
      is_active: true,
      slug: { [Op.in]: STOREFRONT_ROOT_SLUGS },
    },
    attributes: categoryAttributes,
    include: [
      {
        model: Category,
        as: 'children',
        where: { is_active: true },
        required: false,
        attributes: categoryAttributes,
      },
    ],
    order: [
      ['slug', 'ASC'],
      [{ model: Category, as: 'children' }, 'name', 'ASC'],
    ],
  });

export const getCategoryService = async (id) => {
  const category = await Category.findByPk(id, {
    attributes: categoryAttributes,
    include: [
      {
        model: Category,
        as: 'parent',
        attributes: categoryAttributes,
        required: false,
      },
      {
        model: Category,
        as: 'children',
        attributes: categoryAttributes,
        required: false,
      },
    ],
  });
  if (!category) throw new ApiError('Category not found', 404);
  return category;
};

export const resolveRootCategory = async (slug, options = {}) => {
  const normalized = normalizeSlug(slug);
  if (!STOREFRONT_ROOT_SLUGS.includes(normalized)) {
    throw new ApiError('category must be either men or women', 400);
  }

  const root = await Category.findOne({
    where: { slug: normalized, parent_id: null, is_active: true },
    transaction: options.transaction,
  });
  if (!root)
    throw new ApiError(`Category "${normalized}" is not configured`, 404);
  return root;
};

export const resolveCategoryScope = async (
  parentSlug,
  childSlug,
  options = {},
) => {
  const parent = await resolveRootCategory(parentSlug, options);
  if (!childSlug) {
    const children = await Category.findAll({
      where: { parent_id: parent.id, is_active: true },
      attributes: categoryAttributes,
      transaction: options.transaction,
      order: [['name', 'ASC']],
    });
    return {
      parent,
      child: null,
      children,
      categoryIds: children.map((item) => item.id),
    };
  }

  const normalizedChild = normalizeSlug(childSlug);
  const child = await Category.findOne({
    where: { parent_id: parent.id, slug: normalizedChild, is_active: true },
    attributes: categoryAttributes,
    transaction: options.transaction,
  });
  if (!child) {
    throw new ApiError(
      `Subcategory "${normalizedChild}" does not belong to ${parent.name}`,
      400,
    );
  }
  return { parent, child, children: [child], categoryIds: [child.id] };
};

export const validateProductCategorySelection = async (
  categoryId,
  requestedParentSlug,
  options = {},
) => {
  const category = await Category.findOne({
    where: { id: Number(categoryId), is_active: true },
    include: [
      {
        model: Category,
        as: 'parent',
        where: { is_active: true, slug: { [Op.in]: STOREFRONT_ROOT_SLUGS } },
        required: true,
        attributes: categoryAttributes,
      },
    ],
    transaction: options.transaction,
  });

  if (!category) {
    throw new ApiError(
      'category_id must reference an active Men/Women child category',
      400,
    );
  }
  if (
    requestedParentSlug &&
    normalizeSlug(requestedParentSlug) !== category.parent.slug
  ) {
    throw new ApiError(
      `Category "${category.slug}" does not belong to ${requestedParentSlug}`,
      400,
    );
  }
  return category;
};

export const destroyCategoryService = async (id) => {
  const category = await Category.findByPk(id, {
    include: [{ model: Category, as: 'children', required: false }],
  });
  if (!category) throw new ApiError('Category not found', 404);
  if (category.children?.length) {
    throw new ApiError('Deactivate or remove child categories first', 409);
  }
  if (
    await Product.count({
      where: { category_id: category.id },
      paranoid: false,
    })
  ) {
    throw new ApiError(
      'Category is assigned to products and cannot be deleted',
      409,
    );
  }
  await category.destroy();
};

export const updateCategoryService = async (id, updateData) => {
  const category = await Category.findByPk(id);
  if (!category) throw new ApiError('Category not found', 404);

  const parent =
    updateData.parent_id !== undefined
      ? await assertValidParent(updateData.parent_id)
      : null;
  if (updateData.parent_id !== undefined) {
    const movingRoot = category.parent_id === null && parent !== null;
    const promotingChild = category.parent_id !== null && parent === null;
    if (movingRoot || promotingChild) {
      throw new ApiError(
        'Root and child category levels cannot be changed',
        400,
      );
    }
    if (
      parent &&
      category.parent_id !== parent.id &&
      (await Product.count({
        where: { category_id: category.id },
        paranoid: false,
      }))
    ) {
      throw new ApiError(
        'Cannot move a category that is assigned to products',
        409,
      );
    }
  }
  const next = {
    ...(updateData.name !== undefined && {
      name: String(updateData.name).trim(),
    }),
    ...(updateData.slug !== undefined && {
      slug: normalizeSlug(updateData.slug),
    }),
    ...(updateData.is_active !== undefined && {
      is_active: updateData.is_active,
    }),
    ...(updateData.parent_id !== undefined && {
      parent_id: parent?.id ?? null,
    }),
  };
  await category.update(next);
  return getCategoryService(id);
};

// Kept as a compatibility alias for clients that previously called /category/enums.
export const getCategoryEnumsService = getCategoryTreeService;
