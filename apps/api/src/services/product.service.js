import { col, fn, literal, Op, UniqueConstraintError } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import {
  Brand,
  Category,
  Product,
  ProductImage,
  Reviews,
  User,
  UserProfile,
  Order,
  ProductVariant,
  Collection,
} from '../models/index.js';
import { CollabBrand } from '../models/collab.brand.model.js';
import { ApiError } from '../utils/ApiError.util.js';
import { findBrandById } from './brand.service.js';
import {
  resolveCategoryScope,
  validateProductCategorySelection,
} from './category.service.js';
import { OrderItems } from '../models/order.items.model.js';

export const createProductService = async (req) => {
  const reqBody = req.body;
  const transaction = await sequelize.transaction();

  try {
    const thumbnailUrl =
      req.cloudinaryUrls?.thumbnail?.[0] || reqBody.thumbnail_url || null;

    const categoryId = Number(reqBody.category_id);
    let brandId = Number(reqBody.brand_id);

    /*
     * Convert an empty collection value to null.
     */
    const collectionId =
      reqBody.collection_id === undefined ||
      reqBody.collection_id === null ||
      reqBody.collection_id === ''
        ? null
        : Number(reqBody.collection_id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      throw new ApiError('Invalid category_id', 400);
    }

    if (!Number.isInteger(brandId) || brandId <= 0) {
      throw new ApiError('Invalid brand_id', 400);
    }

    if (
      collectionId !== null &&
      (!Number.isInteger(collectionId) || collectionId <= 0)
    ) {
      throw new ApiError('Invalid collection_id', 400);
    }

    const category = await validateProductCategorySelection(
      categoryId,
      reqBody.main_category,
      { transaction },
    );

    let brand = await Brand.findByPk(brandId, {
      transaction,
    });

    if (!brand) {
      const collab = await CollabBrand.findByPk(brandId, { transaction });
      if (collab) {
        [brand] = await Brand.findOrCreate({
          where: { name: collab.name },
          defaults: { name: collab.name },
          transaction,
        });
        brandId = brand.id;
      } else {
        const anyBrand = await Brand.findOne({ transaction });
        if (anyBrand) {
          brand = anyBrand;
          brandId = anyBrand.id;
        } else {
          brand = await Brand.create(
            { name: 'Sahmlot Atelier' },
            { transaction },
          );
          brandId = brand.id;
        }
      }
    }

    /*
     * Collection is optional, but when provided it must exist.
     */
    if (collectionId !== null) {
      const collection = await Collection.findByPk(collectionId, {
        transaction,
      });

      if (!collection) {
        throw new ApiError('Collection not found', 404);
      }
    }

    const parsePriceValue = (val, centsVal) => {
      if (val !== undefined && val !== null && val !== '') {
        return Number(val);
      }
      if (centsVal !== undefined && centsVal !== null && centsVal !== '') {
        const num = Number(centsVal);
        return !Number.isInteger(num) && num < 100 ? num : num / 100;
      }
      return null;
    };

    const priceNum = parsePriceValue(reqBody.price, reqBody.price_cents) ?? 0;
    const compareAtNum = parsePriceValue(
      reqBody.compare_at,
      reqBody.compare_at_price_cents,
    );
    const priceCents = Math.round(priceNum * 100);
    const compareAtPriceCents =
      compareAtNum !== null ? Math.round(compareAtNum * 100) : null;

    const product = await Product.create(
      {
        title: reqBody.title,
        slug: reqBody.slug,
        description: reqBody.description,
        price: priceNum,
        compare_at: compareAtNum,
        price_cents: priceCents,
        compare_at_price_cents: compareAtPriceCents,

        category_id: categoryId,
        // Compatibility mirrors only; category_id + Category.parent is authoritative.
        main_category: category.parent.slug,
        subcategory: category.slug,
        brand_id: brandId,
        collection_id: collectionId,

        created_by: req.user.id,

        material: reqBody.material,
        fit: reqBody.fit,
        fabric_weight: reqBody.fabric_weight,

        care_instruction: reqBody.care_instruction,
        shipping_info: reqBody.shipping_info,
        return_policy: reqBody.return_policy,

        minimum_order_quantity: Number(reqBody.minimum_order_quantity) || 1,

        thumbnail_url: thumbnailUrl,
        status: reqBody.status || 'ACTIVE',

        is_featured:
          reqBody.is_featured === true || reqBody.is_featured === 'true',
      },
      {
        transaction,
      },
    );

    await transaction.commit();

    return product;
  } catch (error) {
    await transaction.rollback();

    if (error instanceof UniqueConstraintError) {
      const duplicatedFields = error.errors.map((item) => ({
        field: item.path,
        value: item.value,
      }));

      throw new ApiError(
        'Some product fields must be unique or cannot be duplicated',
        400,
        duplicatedFields,
      );
    }

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      error.message || 'Failed to create product',
      error.statusCode || 400,
    );
  }
};

export const getProductsService = async () => {
  try {
    const products = await Product.findAll({
      include: [
        {
          model: ProductImage,
          as: 'images',
          attributes: ['image_url'],
          required: false,
        },
        {
          model: Category,
          as: 'category',
          required: false,
        },
        {
          model: Brand,
          as: 'brand',
          required: false,
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'email'],
          required: false,
          include: [
            {
              model: UserProfile,
              as: 'profile',
              attributes: {
                exclude: ['user_id'],
              },
              required: false,
            },
          ],
        },
        {
          model: ProductVariant,
          as: 'variants',
          required: false,
        },
      ],

      attributes: {
        exclude: ['category_id', 'brand_id', 'created_by'],
      },

      distinct: true,
      order: [['created_at', 'DESC']],
    });

    return products;
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      throw new ApiError('Product already exists', error.statusCode || 409);
    }

    throw new ApiError(
      error.message || 'Failed to retrieve products',
      error.statusCode || 500,
    );
  }
};

export const getAllProductsViaCategoryService = async (categoryId) => {
  try {
    const products = await Product.findAll({
      where: {
        category_id: categoryId,
      },
      include: [
        {
          model: ProductVariant,
          as: 'variants',
        },
      ],
    });
    return products;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode);
  }
};

export const getProductByIdService = async (id) => {
  try {
    const product = await Product.findByPk(id, {
      include: [
        {
          model: Category,
          attributes: ['id', 'name'],
          as: 'category',
          required: false,
        },
        {
          model: Brand,
          attributes: ['id', 'name'],
          as: 'brand',
          required: false,
        },
        {
          model: ProductVariant,
          as: 'variants',
          required: false,
        },
        {
          model: ProductImage,
          as: 'images',
          attributes: ['image_url'],
          required: false,
        },
        {
          model: Reviews,
          as: 'reviews',
          attributes: ['rating', 'comment'],
          required: false,
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'email'],
              required: false,
              include: [
                {
                  model: UserProfile,
                  attributes: ['first_name', 'last_name'],
                  as: 'profile',
                  required: false,
                },
              ],
            },
          ],
        },
      ],
    });

    if (!product) {
      throw new ApiError('Product not found', 404);
    }

    return product;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode);
  }
};

export const updateProductService = async (productId, req) => {
  const reqBody = req.body || {};
  const urls = req.cloudinaryUrls || {};
  const t = await sequelize.transaction();

  try {
    const findExist = await Product.findByPk(productId, { transaction: t });

    if (!findExist) {
      throw new ApiError('Product not found', 404);
    }

    // Verify hierarchy and relations before applying an update.
    const effectiveCategoryId = reqBody.category_id ?? findExist.category_id;
    const selectedCategory = await validateProductCategorySelection(
      effectiveCategoryId,
      reqBody.main_category,
      { transaction: t },
    );
    if (reqBody.brand_id) await findBrandById(reqBody.brand_id);

    // Check slug uniqueness if slug is changing
    if (reqBody.slug && reqBody.slug.trim() !== findExist.slug) {
      const existSlug = await Product.findOne({
        where: {
          slug: reqBody.slug.trim(),
          id: { [Op.ne]: productId },
        },
        transaction: t,
      });

      if (existSlug) {
        throw new ApiError('Product slug already exists', 409);
      }
    }

    // Get Cloudinary thumbnail (use existing if not newly uploaded)
    const thumbnailUrl = urls.thumbnail?.[0] || findExist.thumbnail_url;

    await findExist.update(
      {
        title:
          reqBody.title !== undefined ? reqBody.title.trim() : findExist.title,
        slug: reqBody.slug !== undefined ? reqBody.slug.trim() : findExist.slug,
        description:
          reqBody.description !== undefined
            ? reqBody.description
            : findExist.description,
        price:
          reqBody.price !== undefined
            ? Number(reqBody.price)
            : reqBody.price_cents !== undefined
              ? Number(reqBody.price_cents) / 100
              : findExist.price,
        compare_at:
          reqBody.compare_at !== undefined
            ? reqBody.compare_at === null || reqBody.compare_at === ''
              ? null
              : Number(reqBody.compare_at)
            : reqBody.compare_at_price_cents !== undefined
              ? reqBody.compare_at_price_cents === null ||
                reqBody.compare_at_price_cents === ''
                ? null
                : Number(reqBody.compare_at_price_cents) / 100
              : findExist.compare_at,
        price_cents:
          reqBody.price !== undefined
            ? Math.round(Number(reqBody.price) * 100)
            : reqBody.price_cents !== undefined
              ? Number(reqBody.price_cents)
              : findExist.price_cents,
        compare_at_price_cents:
          reqBody.compare_at !== undefined
            ? reqBody.compare_at === null || reqBody.compare_at === ''
              ? null
              : Math.round(Number(reqBody.compare_at) * 100)
            : reqBody.compare_at_price_cents !== undefined
              ? reqBody.compare_at_price_cents === null ||
                reqBody.compare_at_price_cents === ''
                ? null
                : Number(reqBody.compare_at_price_cents)
              : findExist.compare_at_price_cents,
        category_id:
          reqBody.category_id !== undefined
            ? Number(reqBody.category_id)
            : findExist.category_id,
        main_category: selectedCategory.parent.slug,
        subcategory: selectedCategory.slug,
        brand_id:
          reqBody.brand_id !== undefined
            ? Number(reqBody.brand_id)
            : findExist.brand_id,
        collection_id:
          reqBody.collection_id !== undefined
            ? reqBody.collection_id === null
              ? null
              : Number(reqBody.collection_id)
            : findExist.collection_id,

        material:
          reqBody.material !== undefined
            ? reqBody.material
            : findExist.material,
        fit: reqBody.fit !== undefined ? reqBody.fit : findExist.fit,
        fabric_weight:
          reqBody.fabric_weight !== undefined
            ? reqBody.fabric_weight
            : findExist.fabric_weight,
        care_instruction:
          reqBody.care_instruction !== undefined
            ? reqBody.care_instruction
            : findExist.care_instruction,
        shipping_info:
          reqBody.shipping_info !== undefined
            ? reqBody.shipping_info
            : findExist.shipping_info,
        return_policy:
          reqBody.return_policy !== undefined
            ? reqBody.return_policy
            : findExist.return_policy,

        minimum_order_quantity:
          reqBody.minimum_order_quantity !== undefined
            ? Number(reqBody.minimum_order_quantity)
            : findExist.minimum_order_quantity,
        status:
          reqBody.status !== undefined ? reqBody.status : findExist.status,
        is_featured:
          reqBody.is_featured !== undefined
            ? reqBody.is_featured === 'true' || reqBody.is_featured === true
            : findExist.is_featured,

        thumbnail_url: thumbnailUrl,
      },
      {
        transaction: t,
      },
    );

    // Only add new product gallery images if uploaded
    if (urls.product_images?.length) {
      const imagesData = urls.product_images.map((imageUrl) => ({
        image_url: imageUrl,
        product_id: findExist.id,
      }));
      await ProductImage.bulkCreate(imagesData, { transaction: t });
    }

    await t.commit();

    // Re-fetch updated product with all associations (variants, images, category, brand)
    return await getProductByIdService(productId);
  } catch (error) {
    await t.rollback();
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

export const destroyProductService = async (productId) => {
  try {
    const productDelete = await Product.findByPk(productId);
    if (!productDelete) {
      throw new ApiError('Product to Delete not found', 404);
    }
    await productDelete.destroy();
  } catch (error) {
    throw new ApiError(error.message, error.statusCode);
  }
};

/**
 * Helper to parse comma-separated strings or arrays into clean string lists
 */
const parseList = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val
      .flatMap((v) => String(v).split(','))
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return String(val)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
};

export const searchProductsService = async (queryParams = {}) => {
  const {
    q,
    category_id,
    categories,
    category,
    subcategory,
    subcategories,
    brand_id,
    brands,
    collection_id,
    status,
    is_featured,
    badge,
    availability,
    rating,
    min_rating,
    min_price,
    max_price,
    size,
    sizes: rawSizes,
    color,
    colors: rawColors,
    page = 1,
    limit = 20,
    sort_by = 'recommended',
    sort_order = 'DESC',
  } = queryParams;

  const whereClause = { status: status || 'ACTIVE' };

  // Keyword search on title and description
  if (q && q.trim()) {
    whereClause[Op.or] = [
      { title: { [Op.iLike]: `%${q.trim()}%` } },
      { description: { [Op.iLike]: `%${q.trim()}%` } },
    ];
  }

  const rawCategoryIdParam = category_id || categories;
  const categoryList = parseList(rawCategoryIdParam)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
  const subcategoryList = parseList(subcategory || subcategories);
  const brandList = parseList(brand_id || brands)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
  const sizeList = parseList(size || rawSizes);
  const colorList = parseList(color || rawColors);
  const pageNumber = Number(page);
  const limitNumber = Number(limit);
  if (!Number.isInteger(pageNumber) || pageNumber < 1) {
    throw new ApiError('page must be a positive integer', 400);
  }
  if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > 100) {
    throw new ApiError('limit must be an integer between 1 and 100', 400);
  }
  if ((brand_id || brands) && brandList.length === 0) {
    throw new ApiError('brand filters must contain positive integer IDs', 400);
  }

  // Handle special frontend category tabs and explicit badge
  const categorySlug =
    typeof category === 'string' ? category.trim().toLowerCase() : '';
  const activeBadge = badge || (categorySlug === 'new' ? 'New' : undefined);

  if (activeBadge === 'New') {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const newCondition = {
      [Op.or]: [
        { is_featured: true },
        { created_at: { [Op.gte]: thirtyDaysAgo } },
      ],
    };
    if (whereClause[Op.or]) {
      // Avoid overwriting search q `Op.or`
      whereClause[Op.and] = [newCondition];
    } else {
      whereClause[Op.or] = newCondition[Op.or];
    }
  }
  if (activeBadge === 'Sale') {
    whereClause.compare_at_price_cents = {
      [Op.gt]: col('Product.price_cents'),
    };
  }

  if (categorySlug) {
    if (categorySlug === 'sale') {
      whereClause.compare_at_price_cents = {
        [Op.gt]: col('Product.price_cents'),
      };
    } else if (categorySlug === 'bestsellers' || categorySlug === 'limited') {
      // Best sellers and limited maps could be handled here
    } else if (categorySlug !== 'all' && categorySlug !== 'new') {
      const requestedChildren = subcategoryList.length
        ? subcategoryList
        : [null];
      const scopes = await Promise.all(
        requestedChildren.map((childSlug) =>
          resolveCategoryScope(categorySlug, childSlug),
        ),
      );
      whereClause.category_id = {
        [Op.in]: [...new Set(scopes.flatMap((scope) => scope.categoryIds))],
      };
    }
  } else if (categoryList.length === 1) {
    whereClause.category_id = categoryList[0];
  } else if (categoryList.length > 1) {
    whereClause.category_id = { [Op.in]: categoryList };
  }

  if (subcategoryList.length && !categorySlug) {
    throw new ApiError(
      'subcategory requires category=men or category=women',
      400,
    );
  }

  if (brandList.length === 1) {
    whereClause.brand_id = brandList[0];
  } else if (brandList.length > 1) {
    whereClause.brand_id = { [Op.in]: brandList };
  }

  if (collection_id) {
    const collectionId = Number(collection_id);
    if (!Number.isInteger(collectionId) || collectionId < 1) {
      throw new ApiError('collection_id must be a positive integer', 400);
    }
    whereClause.collection_id = collectionId;
  }
  if (is_featured !== undefined) {
    whereClause.is_featured = is_featured === 'true' || is_featured === true;
  }

  // Build variant filter (price, size, color)
  const variantFilterCondition = { is_active: true };
  let requiresVariantFilter = false;

  if (availability === 'in-stock' || availability === 'in_stock') {
    variantFilterCondition.stock_quantity = { [Op.gt]: 0 };
    requiresVariantFilter = true;
  }

  const minimumRating = min_rating ?? rating;
  if (minimumRating !== undefined && minimumRating !== '') {
    const parsedRating = Number(minimumRating);
    if (
      !Number.isFinite(parsedRating) ||
      parsedRating < 0 ||
      parsedRating > 5
    ) {
      throw new ApiError('rating must be between 0 and 5', 400);
    }
    whereClause.rating_avg = { [Op.gte]: parsedRating };
  }

  if (min_price !== undefined && min_price !== '') {
    if (!Number.isFinite(Number(min_price)) || Number(min_price) < 0) {
      throw new ApiError('min_price must be a non-negative number', 400);
    }
    variantFilterCondition.price_cents = {
      ...(variantFilterCondition.price_cents || {}),
      [Op.gte]: Math.round(Number(min_price) * 100),
    };
    requiresVariantFilter = true;
  }

  if (max_price !== undefined && max_price !== '') {
    if (!Number.isFinite(Number(max_price)) || Number(max_price) < 0) {
      throw new ApiError('max_price must be a non-negative number', 400);
    }
    variantFilterCondition.price_cents = {
      ...(variantFilterCondition.price_cents || {}),
      [Op.lte]: Math.round(Number(max_price) * 100),
    };
    requiresVariantFilter = true;
  }

  if (sizeList.length > 0) {
    variantFilterCondition.size = { [Op.in]: sizeList };
    requiresVariantFilter = true;
  }

  if (colorList.length > 0) {
    variantFilterCondition[Op.or] = colorList.map((c) => ({
      color: { [Op.iLike]: `%${c}%` },
    }));
    requiresVariantFilter = true;
  }

  if (requiresVariantFilter) {
    const matchingVariants = await ProductVariant.findAll({
      where: variantFilterCondition,
      attributes: ['product_id'],
      group: ['product_id'],
    });
    const matchingProductIds = matchingVariants.map((v) => v.product_id);
    if (whereClause.id) {
      whereClause.id = {
        [Op.and]: [whereClause.id, { [Op.in]: matchingProductIds }],
      };
    } else {
      whereClause.id = { [Op.in]: matchingProductIds };
    }
  }

  // Resolve sort order matching UI options
  let orderArray = [['created_at', 'DESC']];

  switch (sort_by.toLowerCase()) {
    case 'recommended':
      orderArray = [
        ['is_featured', 'DESC'],
        ['created_at', 'DESC'],
      ];
      break;
    case 'newest':
      orderArray = [['created_at', 'DESC']];
      break;
    case 'most_popular':
    case 'popular':
      orderArray = [
        ['like_count', 'DESC'],
        ['reviews_count', 'DESC'],
      ];
      break;
    case 'top_rated':
    case 'top-rated':
    case 'rating':
      orderArray = [['rating_avg', 'DESC']];
      break;
    case 'low_to_high':
    case 'low-to-high':
    case 'price_asc':
      orderArray = [
        [{ model: ProductVariant, as: 'variants' }, 'price_cents', 'ASC'],
      ];
      break;
    case 'high_to_low':
    case 'high-to-low':
    case 'price_desc':
      orderArray = [
        [{ model: ProductVariant, as: 'variants' }, 'price_cents', 'DESC'],
      ];
      break;
    default: {
      const validSortFields = [
        'created_at',
        'title',
        'rating_avg',
        'like_count',
        'reviews_count',
      ];
      if (validSortFields.includes(sort_by)) {
        const safeSortOrder =
          sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
        orderArray = [[sort_by, safeSortOrder]];
      }
    }
  }

  const offset = (pageNumber - 1) * limitNumber;

  const { count, rows } = await Product.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: ProductVariant,
        as: 'variants',
        // Fetch all active variants for matched products to not strip UI options
        where: { is_active: true },
        required: false,
        attributes: [
          'id',
          'sku',
          'color',
          'color_hex',
          'size',
          'price_cents',
          'compare_at_price_cents',
          'stock_quantity',
          'image_url',
          'is_active',
        ],
      },
      {
        model: ProductImage,
        as: 'images',
        attributes: ['image_url'],
        required: false,
      },
      {
        model: Category,
        as: 'category',
        required: false,
        attributes: ['id', 'name', 'slug', 'parent_id', 'is_active'],
        include: [
          {
            model: Category,
            as: 'parent',
            attributes: ['id', 'name', 'slug'],
            required: false,
          },
        ],
      },
      {
        model: Brand,
        as: 'brand',
        attributes: ['id', 'name'],
        required: false,
      },
      {
        model: Collection,
        as: 'collection',
        attributes: ['id', 'name'],
        required: false,
      },
    ],
    attributes: {
      exclude: ['category_id', 'brand_id', 'collection_id', 'created_by'],
    },
    order: orderArray,
    limit: limitNumber,
    offset,
    distinct: true,
  });

  return {
    products: rows,
    total: count,
    page: pageNumber,
    limit: limitNumber,
    totalPages: Math.ceil(count / limitNumber),
  };
};

/**
 * GET Available Filter Options / Facets for the UI Filter Modal
 */
export const getProductFilterOptionsService = async (query = {}) => {
  try {
    if (!query.category) {
      throw new ApiError(
        'category=men or category=women is required for storefront facets',
        400,
      );
    }

    const scope = await resolveCategoryScope(query.category, query.subcategory);
    const parentScope = query.subcategory
      ? await resolveCategoryScope(query.category)
      : scope;
    const products = await Product.findAll({
      where: {
        category_id: { [Op.in]: scope.categoryIds },
        status: 'ACTIVE',
      },
      attributes: [
        'id',
        'brand_id',
        'collection_id',
        'is_featured',
        'compare_at_price_cents',
      ],
      include: [
        {
          model: ProductVariant,
          as: 'variants',
          where: { is_active: true },
          required: false,
          attributes: ['size', 'color', 'price_cents', 'stock_quantity'],
        },
        {
          model: Brand,
          as: 'brand',
          attributes: ['id', 'name'],
          required: false,
        },
        {
          model: Collection,
          as: 'collection',
          attributes: ['id', 'name', 'slug'],
          required: false,
        },
      ],
    });

    const sizesSet = new Set();
    const colorsSet = new Set();
    const brandsMap = new Map();
    const collectionsMap = new Map();
    const badgesSet = new Set();
    let minPriceCents = Infinity;
    let maxPriceCents = 0;
    let inStock = 0;

    products.forEach((product) => {
      if (product.brand)
        brandsMap.set(product.brand.id, product.brand.toJSON());
      if (product.collection) {
        collectionsMap.set(product.collection.id, product.collection.toJSON());
      }
      if (product.is_featured) badgesSet.add('New');
      if (product.compare_at_price_cents) badgesSet.add('Sale');
      let productInStock = false;
      product.variants.forEach((variant) => {
        if (variant.size) sizesSet.add(variant.size);
        if (variant.color) colorsSet.add(variant.color.trim());
        if (variant.stock_quantity > 0) productInStock = true;
        if (variant.price_cents != null) {
          if (variant.price_cents < minPriceCents)
            minPriceCents = variant.price_cents;
          if (variant.price_cents > maxPriceCents)
            maxPriceCents = variant.price_cents;
        }
      });
      if (productInStock) inStock += 1;
    });

    const sortSizes = (sizes) => {
      const order = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
      return Array.from(sizes).sort((a, b) => {
        const ia = order.indexOf(a);
        const ib = order.indexOf(b);
        if (ia !== -1 && ib !== -1) return ia - ib;
        return a.localeCompare(b);
      });
    };

    return {
      sortOptions: [
        { label: 'Recommended', value: 'recommended' },
        { label: 'Newest', value: 'newest' },
        { label: 'Most Popular', value: 'most_popular' },
        { label: 'Top Rated', value: 'top_rated' },
        { label: 'Price: Low to High', value: 'low_to_high' },
        { label: 'Price: High to Low', value: 'high_to_low' },
      ],
      sizes: sortSizes(sizesSet),
      colors: Array.from(colorsSet).sort(),
      priceRange: {
        min_price:
          minPriceCents === Infinity
            ? 0
            : Number((minPriceCents / 100).toFixed(2)),
        max_price:
          maxPriceCents === 0 ? 500 : Number((maxPriceCents / 100).toFixed(2)),
      },
      mainCategory: {
        id: scope.parent.id,
        name: scope.parent.name,
        slug: scope.parent.slug,
      },
      categories: parentScope.children.map(({ id, name, slug, parent_id }) => ({
        id,
        name,
        slug,
        parent_id,
      })),
      brands: Array.from(brandsMap.values()).sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
      collections: Array.from(collectionsMap.values()).sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
      badges: Array.from(badgesSet).sort(),
      availability: {
        inStock,
        outOfStock: products.length - inStock,
      },
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error.message || 'Failed to fetch filter options', 500);
  }
};

export const getPopularProductsService = async (limit = 10) => {
  const popularProducts = await Product.findAll({
    include: [
      {
        model: OrderItems,
        as: 'orderItems', // must match association in models/index.js
        attributes: [],
        required: true, // only products that have at least one matching order item
        include: [
          {
            model: Order,
            as: 'order', // must match OrderItems → Order association (models/index.js)
            attributes: [],
            required: true,
            where: { status: 'PAID' }, // only count items from PAID orders
          },
        ],
      },
      {
        model: ProductImage,
        as: 'images',
        separate: true, // load images in a separate query to avoid GROUP BY issues
      },
    ],
    // Adjusted to remove old fields like 'price' and match the creation payload
    attributes: [
      'id',
      'title',
      'thumbnail_url',
      [fn('COALESCE', fn('SUM', col('orderItems.quantity')), 0), 'total_sold'],
    ],
    group: [col('product_tb.id')], // Ensure 'product_tb' matches your actual table name config
    order: [[literal('"total_sold"'), 'DESC']],
    limit,
    subQuery: false,
  });

  return popularProducts;
};
