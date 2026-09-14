import { Op } from 'sequelize';
import { sequelize } from '../config/SequelizeORM.js';
import { ProductVariant } from '../models/product.variant.model.js';
import { Product } from '../models/products.model.js';
import { ApiError } from '../utils/ApiError.util.js';

/**
 * CREATE Product Variant
 */
export const CreateProductVariantService = async (reqBody = {}) => {
  const transaction = await sequelize.transaction();

  try {
    const {
      product_id,
      sku,
      color,
      color_hex,
      size,
      price_cents,
      compare_at_price_cents,
      stock_quantity = 0,
      image_url,
      barcode,
      weight_grams,
      is_active = true,
    } = reqBody;

    if (!product_id) {
      throw new ApiError('Product ID is required', 400);
    }

    if (!sku?.trim()) {
      throw new ApiError('SKU is required', 400);
    }

    if (!color?.trim()) {
      throw new ApiError('Color is required', 400);
    }

    if (!size) {
      throw new ApiError('Size is required', 400);
    }

    const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

    if (!validSizes.includes(size)) {
      throw new ApiError(`Size must be one of: ${validSizes.join(', ')}`, 400);
    }

    const parsedProductId = Number(product_id);
    const parsedPrice = Number(price_cents);
    const parsedComparePrice =
      compare_at_price_cents == null || compare_at_price_cents === ''
        ? null
        : Number(compare_at_price_cents);

    const parsedStock =
      stock_quantity == null || stock_quantity === ''
        ? 0
        : Number(stock_quantity);

    const parsedWeight =
      weight_grams == null || weight_grams === '' ? null : Number(weight_grams);

    if (!Number.isInteger(parsedProductId) || parsedProductId <= 0) {
      throw new ApiError('Product ID must be a valid integer', 400);
    }

    if (!Number.isInteger(parsedPrice) || parsedPrice < 0) {
      throw new ApiError('Price must be a non-negative integer in cents', 400);
    }

    if (
      parsedComparePrice !== null &&
      (!Number.isInteger(parsedComparePrice) || parsedComparePrice < 0)
    ) {
      throw new ApiError(
        'Compare-at price must be a non-negative integer',
        400,
      );
    }

    if (parsedComparePrice !== null && parsedComparePrice < parsedPrice) {
      throw new ApiError(
        'Compare-at price cannot be lower than the selling price',
        400,
      );
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      throw new ApiError('Stock quantity must be a non-negative integer', 400);
    }

    if (
      parsedWeight !== null &&
      (!Number.isInteger(parsedWeight) || parsedWeight < 0)
    ) {
      throw new ApiError('Weight must be a non-negative integer', 400);
    }

    const product = await Product.findByPk(parsedProductId, {
      transaction,
    });

    if (!product) {
      throw new ApiError('Product not found', 404);
    }

    const existingSku = await ProductVariant.findOne({
      where: {
        sku: sku.trim(),
      },
      transaction,
    });

    if (existingSku) {
      throw new ApiError('SKU already exists', 409);
    }

    const existingVariant = await ProductVariant.findOne({
      where: {
        product_id: parsedProductId,
        color: color.trim(),
        size,
      },
      transaction,
    });

    if (existingVariant) {
      throw new ApiError(
        `A ${color.trim()} variant with size ${size} already exists for this product`,
        409,
      );
    }

    const variant = await ProductVariant.create(
      {
        product_id: parsedProductId,
        sku: sku.trim(),
        color: color.trim(),
        color_hex: color_hex?.trim() || null,
        size,
        price_cents: parsedPrice,
        compare_at_price_cents: parsedComparePrice,
        stock_quantity: parsedStock,
        image_url: image_url?.trim() || null,
        barcode: barcode?.trim() || null,
        weight_grams: parsedWeight,
        is_active: typeof is_active === 'boolean' ? is_active : true,
      },
      {
        transaction,
      },
    );

    await transaction.commit();

    return variant;
  } catch (error) {
    await transaction.rollback();

    if (error.name === 'SequelizeUniqueConstraintError') {
      throw new ApiError(
        error.errors?.[0]?.message || 'Product variant already exists',
        409,
      );
    }

    if (error.name === 'SequelizeValidationError') {
      throw new ApiError(
        error.errors?.[0]?.message || 'Invalid variant data',
        400,
      );
    }

    throw new ApiError(
      error.message || 'Failed to create product variant',
      error.statusCode || 500,
    );
  }
};

/**
 * READ — Get All Product Variants (with pagination & filters)
 */
export const getAllProductVariantsService = async (query = {}) => {
  try {
    const { product_id, color, size, is_active, page = 1, limit = 20 } = query;

    const whereClause = {};

    if (product_id) whereClause.product_id = Number(product_id);
    if (color) whereClause.color = { [Op.iLike]: `%${color.trim()}%` };
    if (size) whereClause.size = size;
    if (is_active !== undefined) {
      whereClause.is_active = is_active === 'true' || is_active === true;
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await ProductVariant.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'title', 'thumbnail_url'],
          required: false,
        },
      ],
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset,
      distinct: true,
    });

    return {
      variants: rows,
      total: count,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(count / Number(limit)),
    };
  } catch (error) {
    throw new ApiError(
      error.message || 'Failed to retrieve product variants',
      error.statusCode || 500,
    );
  }
};

/**
 * READ — Get Single Variant by ID
 */
export const getProductVariantByIdService = async (variantId) => {
  try {
    const variant = await ProductVariant.findByPk(variantId, {
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'title', 'thumbnail_url', 'status'],
          required: false,
        },
      ],
    });

    if (!variant) {
      throw new ApiError('Product variant not found', 404);
    }

    return variant;
  } catch (error) {
    throw new ApiError(
      error.message || 'Failed to retrieve product variant',
      error.statusCode || 500,
    );
  }
};

/**
 * READ — Get All Variants by Product ID
 */
export const getVariantsByProductIdService = async (productId) => {
  try {
    const product = await Product.findByPk(productId);
    if (!product) {
      throw new ApiError('Product not found', 404);
    }

    const variants = await ProductVariant.findAll({
      where: { product_id: productId },
      order: [
        ['color', 'ASC'],
        ['size', 'ASC'],
      ],
    });

    return variants;
  } catch (error) {
    throw new ApiError(
      error.message || 'Failed to retrieve variants for product',
      error.statusCode || 500,
    );
  }
};

/**
 * UPDATE Product Variant by ID
 */
export const updateProductVariantService = async (variantId, reqBody = {}) => {
  const transaction = await sequelize.transaction();

  try {
    const variant = await ProductVariant.findByPk(variantId, { transaction });

    if (!variant) {
      throw new ApiError('Product variant not found', 404);
    }

    const {
      sku,
      color,
      color_hex,
      size,
      price_cents,
      compare_at_price_cents,
      stock_quantity,
      image_url,
      barcode,
      weight_grams,
      is_active,
    } = reqBody;

    // SKU uniqueness check if SKU is changing
    if (sku && sku.trim() !== variant.sku) {
      const existingSku = await ProductVariant.findOne({
        where: {
          sku: sku.trim(),
          id: { [Op.ne]: variantId },
        },
        transaction,
      });

      if (existingSku) {
        throw new ApiError('SKU already exists', 409);
      }
    }

    // Color/Size combination check if either is changing
    const newColor = color !== undefined ? color.trim() : variant.color;
    const newSize = size !== undefined ? size : variant.size;

    if (newColor !== variant.color || newSize !== variant.size) {
      const existingCombo = await ProductVariant.findOne({
        where: {
          product_id: variant.product_id,
          color: newColor,
          size: newSize,
          id: { [Op.ne]: variantId },
        },
        transaction,
      });

      if (existingCombo) {
        throw new ApiError(
          `A ${newColor} variant with size ${newSize} already exists for this product`,
          409,
        );
      }
    }

    // Validate size if updated
    if (size) {
      const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
      if (!validSizes.includes(size)) {
        throw new ApiError(
          `Size must be one of: ${validSizes.join(', ')}`,
          400,
        );
      }
    }

    // Validate prices if updated
    const finalPrice =
      price_cents !== undefined ? Number(price_cents) : variant.price_cents;
    const finalComparePrice =
      compare_at_price_cents !== undefined
        ? compare_at_price_cents === null || compare_at_price_cents === ''
          ? null
          : Number(compare_at_price_cents)
        : variant.compare_at_price_cents;

    if (
      price_cents !== undefined &&
      (!Number.isInteger(finalPrice) || finalPrice < 0)
    ) {
      throw new ApiError('Price must be a non-negative integer in cents', 400);
    }

    if (
      finalComparePrice !== null &&
      (!Number.isInteger(finalComparePrice) || finalComparePrice < 0)
    ) {
      throw new ApiError(
        'Compare-at price must be a non-negative integer',
        400,
      );
    }

    if (finalComparePrice !== null && finalComparePrice < finalPrice) {
      throw new ApiError(
        'Compare-at price cannot be lower than the selling price',
        400,
      );
    }

    await variant.update(
      {
        sku: sku !== undefined ? sku.trim() : variant.sku,
        color: color !== undefined ? color.trim() : variant.color,
        color_hex:
          color_hex !== undefined
            ? color_hex?.trim() || null
            : variant.color_hex,
        size: size !== undefined ? size : variant.size,
        price_cents: finalPrice,
        compare_at_price_cents: finalComparePrice,
        stock_quantity:
          stock_quantity !== undefined
            ? Number(stock_quantity)
            : variant.stock_quantity,
        image_url:
          image_url !== undefined
            ? image_url?.trim() || null
            : variant.image_url,
        barcode:
          barcode !== undefined ? barcode?.trim() || null : variant.barcode,
        weight_grams:
          weight_grams !== undefined
            ? weight_grams === null
              ? null
              : Number(weight_grams)
            : variant.weight_grams,
        is_active:
          is_active !== undefined ? Boolean(is_active) : variant.is_active,
      },
      { transaction },
    );

    await transaction.commit();
    return variant;
  } catch (error) {
    await transaction.rollback();
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

/**
 * DELETE Product Variant by ID
 */
export const deleteProductVariantService = async (variantId) => {
  try {
    const variant = await ProductVariant.findByPk(variantId);

    if (!variant) {
      throw new ApiError('Product variant not found', 404);
    }

    await variant.destroy();
    return { message: 'Product variant deleted successfully' };
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};
