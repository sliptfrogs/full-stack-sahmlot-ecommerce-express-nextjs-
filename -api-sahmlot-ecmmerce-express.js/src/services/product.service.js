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
import { getCategoryService } from './category.service.js';
import { OrderItems } from '../models/order.items.model.js';

export const createProductService = async (req) => {
  const reqBody = req.body;
  const transaction = await sequelize.transaction();

  try {
    const thumbnailUrl =
      req.cloudinaryUrls?.thumbnail?.[0] || reqBody.thumbnail_url || null;

    const categoryId = Number(reqBody.category_id);
    const brandId = Number(reqBody.brand_id);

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

    const category = await Category.findByPk(categoryId, {
      transaction,
    });

    if (!category) {
      throw new ApiError('Category not found', 404);
    }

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
          brand = await Brand.create({ name: 'Sahmlot Atelier' }, { transaction });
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

    const priceNum = reqBody.price !== undefined ? Number(reqBody.price) : (reqBody.price_cents ? Number(reqBody.price_cents) / 100 : 0);
    const compareAtNum = reqBody.compare_at ? Number(reqBody.compare_at) : (reqBody.compare_at_price_cents ? Number(reqBody.compare_at_price_cents) / 100 : null);
    const priceCents = Math.round(priceNum * 100);
    const compareAtPriceCents = compareAtNum ? Math.round(compareAtNum * 100) : null;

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
        subcategory: reqBody.subcategory || null,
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

    // Verify relations exist if being updated
    if (reqBody.category_id) await getCategoryService(reqBody.category_id);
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
        title: reqBody.title !== undefined ? reqBody.title.trim() : findExist.title,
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
            ? (reqBody.compare_at === null || reqBody.compare_at === '' ? null : Number(reqBody.compare_at))
            : reqBody.compare_at_price_cents !== undefined
              ? (reqBody.compare_at_price_cents === null || reqBody.compare_at_price_cents === '' ? null : Number(reqBody.compare_at_price_cents) / 100)
              : findExist.compare_at,
        price_cents:
          reqBody.price !== undefined
            ? Math.round(Number(reqBody.price) * 100)
            : reqBody.price_cents !== undefined
              ? Number(reqBody.price_cents)
              : findExist.price_cents,
        compare_at_price_cents:
          reqBody.compare_at !== undefined
            ? (reqBody.compare_at === null || reqBody.compare_at === '' ? null : Math.round(Number(reqBody.compare_at) * 100))
            : reqBody.compare_at_price_cents !== undefined
              ? (reqBody.compare_at_price_cents === null || reqBody.compare_at_price_cents === '' ? null : Number(reqBody.compare_at_price_cents))
              : findExist.compare_at_price_cents,
        category_id:
          reqBody.category_id !== undefined
            ? Number(reqBody.category_id)
            : findExist.category_id,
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
          reqBody.material !== undefined ? reqBody.material : findExist.material,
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
    brand_id,
    brands,
    collection_id,
    status,
    is_featured,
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

  const whereClause = {};

  // Keyword search on title and description
  if (q && q.trim()) {
    whereClause[Op.or] = [
      { title: { [Op.iLike]: `%${q.trim()}%` } },
      { description: { [Op.iLike]: `%${q.trim()}%` } },
    ];
  }

  // Parse multi-value filters (supports comma-separated string or array)
  const categoryList = parseList(category_id || categories)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
  const brandList = parseList(brand_id || brands)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);
  const sizeList = parseList(size || rawSizes);
  const colorList = parseList(color || rawColors);

  if (categoryList.length === 1) {
    whereClause.category_id = categoryList[0];
  } else if (categoryList.length > 1) {
    whereClause.category_id = { [Op.in]: categoryList };
  }

  if (brandList.length === 1) {
    whereClause.brand_id = brandList[0];
  } else if (brandList.length > 1) {
    whereClause.brand_id = { [Op.in]: brandList };
  }

  if (collection_id) whereClause.collection_id = Number(collection_id);
  if (status) whereClause.status = status;
  if (is_featured !== undefined) {
    whereClause.is_featured = is_featured === 'true' || is_featured === true;
  }

  // Build variant filter (price, size, color)
  const variantWhere = { is_active: true };
  let requiresVariantFilter = false;

  if (min_price !== undefined && min_price !== '') {
    variantWhere.price_cents = {
      ...(variantWhere.price_cents || {}),
      [Op.gte]: Math.round(Number(min_price) * 100),
    };
    requiresVariantFilter = true;
  }

  if (max_price !== undefined && max_price !== '') {
    variantWhere.price_cents = {
      ...(variantWhere.price_cents || {}),
      [Op.lte]: Math.round(Number(max_price) * 100),
    };
    requiresVariantFilter = true;
  }

  if (sizeList.length > 0) {
    variantWhere.size = { [Op.in]: sizeList };
    requiresVariantFilter = true;
  }

  if (colorList.length > 0) {
    variantWhere[Op.or] = colorList.map((c) => ({
      color: { [Op.iLike]: `%${c}%` },
    }));
    requiresVariantFilter = true;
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
        const safeSortOrder = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
        orderArray = [[sort_by, safeSortOrder]];
      }
    }
  }

  const offset = (Number(page) - 1) * Number(limit);

  const { count, rows } = await Product.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: ProductVariant,
        as: 'variants',
        where: variantWhere,
        required: requiresVariantFilter,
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
        attributes: ['id', 'name'],
        required: false,
      },
      {
        model: Brand,
        as: 'brand',
        attributes: ['id', 'name'],
        required: false,
      },
    ],
    attributes: {
      exclude: ['category_id', 'brand_id', 'collection_id', 'created_by'],
    },
    order: orderArray,
    limit: Number(limit),
    offset,
    distinct: true,
  });

  return {
    products: rows,
    total: count,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(count / Number(limit)),
  };
};

/**
 * GET Available Filter Options / Facets for the UI Filter Modal
 */
export const getProductFilterOptionsService = async () => {
  try {
    const categories = await Category.findAll({
      attributes: ['id', 'name'],
      order: [['name', 'ASC']],
    });

    const brands = await Brand.findAll({
      attributes: ['id', 'name'],
      order: [['name', 'ASC']],
    });

    const activeVariants = await ProductVariant.findAll({
      where: { is_active: true },
      attributes: ['size', 'color', 'price_cents'],
      raw: true,
    });

    const sizesSet = new Set();
    const colorsSet = new Set();
    let minPriceCents = Infinity;
    let maxPriceCents = 0;

    activeVariants.forEach((v) => {
      if (v.size) sizesSet.add(v.size);
      if (v.color) colorsSet.add(v.color.trim());
      if (v.price_cents != null) {
        if (v.price_cents < minPriceCents) minPriceCents = v.price_cents;
        if (v.price_cents > maxPriceCents) maxPriceCents = v.price_cents;
      }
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
        min_price: minPriceCents === Infinity ? 0 : Number((minPriceCents / 100).toFixed(2)),
        max_price: maxPriceCents === 0 ? 500 : Number((maxPriceCents / 100).toFixed(2)),
      },
      categories,
      brands,
    };
  } catch (error) {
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
