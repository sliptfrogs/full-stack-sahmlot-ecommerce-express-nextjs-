import { body, param, query } from 'express-validator';

/**
 * Validation Class for Product Variant requests
 */
export class ProductVariantValidator {
  /**
   * Validation rules for creating a variant (POST)
   */
  static create() {
    return [
      body('product_id')
        .notEmpty()
        .withMessage('Product ID is required')
        .toInt()
        .isInt({ min: 1 })
        .withMessage('Product ID must be a positive integer'),

      body('sku')
        .trim()
        .notEmpty()
        .withMessage('SKU is required')
        .isString()
        .withMessage('SKU must be a string'),

      body('color')
        .trim()
        .notEmpty()
        .withMessage('Color is required')
        .isString()
        .withMessage('Color must be a string'),

      body('color_hex')
        .optional({ nullable: true })
        .trim()
        .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
        .withMessage('Color hex must be a valid hex color (e.g. #000000)'),

      body('size')
        .notEmpty()
        .withMessage('Size is required')
        .isIn(['XS', 'S', 'M', 'L', 'XL', 'XXL'])
        .withMessage('Invalid size. Must be XS, S, M, L, XL, or XXL'),

      body('price_cents')
        .notEmpty()
        .withMessage('Price is required')
        .toInt()
        .isInt({ min: 0 })
        .withMessage('Price must be a non-negative integer in cents'),

      body('compare_at_price_cents')
        .optional({ nullable: true })
        .toInt()
        .isInt({ min: 0 })
        .withMessage('Compare-at price must be a non-negative integer'),

      body('stock_quantity')
        .optional()
        .toInt()
        .isInt({ min: 0 })
        .withMessage('Stock quantity must be a non-negative integer'),

      body('image_url')
        .optional({ nullable: true })
        .trim()
        .isString()
        .withMessage('Image URL must be a string'),

      body('barcode')
        .optional({ nullable: true })
        .trim()
        .isString()
        .withMessage('Barcode must be a string'),

      body('weight_grams')
        .optional({ nullable: true })
        .toInt()
        .isInt({ min: 0 })
        .withMessage('Weight must be a non-negative integer'),

      body('is_active')
        .optional()
        .isBoolean()
        .withMessage('is_active must be true or false'),
    ];
  }

  /**
   * Validation rules for updating a variant (PATCH)
   */
  static update() {
    return [
      param('id')
        .notEmpty()
        .withMessage('Variant ID parameter is required')
        .toInt()
        .isInt({ min: 1 })
        .withMessage('Variant ID must be a positive integer'),

      body()
        .custom((value, { req }) => {
          if (!req.body || Object.keys(req.body).length === 0) {
            throw new Error(
              'At least one field must be provided in the request body to update. Allowed fields: sku, color, color_hex, size, price_cents, compare_at_price_cents, stock_quantity, image_url, barcode, weight_grams, is_active',
            );
          }
          return true;
        }),

      body('sku')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('SKU cannot be empty')
        .isString()
        .withMessage('SKU must be a string'),

      body('color')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Color cannot be empty')
        .isString()
        .withMessage('Color must be a string'),

      body('color_hex')
        .optional({ nullable: true })
        .trim()
        .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
        .withMessage('Color hex must be a valid hex color (e.g. #000000)'),

      body('size')
        .optional()
        .isIn(['XS', 'S', 'M', 'L', 'XL', 'XXL'])
        .withMessage('Invalid size. Must be XS, S, M, L, XL, or XXL'),

      body('price_cents')
        .optional()
        .toInt()
        .isInt({ min: 0 })
        .withMessage('Price must be a non-negative integer in cents'),

      body('compare_at_price_cents')
        .optional({ nullable: true })
        .toInt()
        .isInt({ min: 0 })
        .withMessage('Compare-at price must be a non-negative integer'),

      body('stock_quantity')
        .optional()
        .toInt()
        .isInt({ min: 0 })
        .withMessage('Stock quantity must be a non-negative integer'),

      body('image_url')
        .optional({ nullable: true })
        .trim()
        .isString()
        .withMessage('Image URL must be a string'),

      body('barcode')
        .optional({ nullable: true })
        .trim()
        .isString()
        .withMessage('Barcode must be a string'),

      body('weight_grams')
        .optional({ nullable: true })
        .toInt()
        .isInt({ min: 0 })
        .withMessage('Weight must be a non-negative integer'),

      body('is_active')
        .optional()
        .isBoolean()
        .withMessage('is_active must be true or false'),
    ];
  }

  /**
   * Validation rules for ID param (GET /:id, DELETE /:id)
   */
  static validateIdParam() {
    return [
      param('id')
        .notEmpty()
        .withMessage('Variant ID is required')
        .toInt()
        .isInt({ min: 1 })
        .withMessage('Variant ID must be a positive integer'),
    ];
  }

  /**
   * Validation rules for Product ID param (GET /product/:productId)
   */
  static validateProductIdParam() {
    return [
      param('productId')
        .notEmpty()
        .withMessage('Product ID is required')
        .toInt()
        .isInt({ min: 1 })
        .withMessage('Product ID must be a positive integer'),
    ];
  }

  /**
   * Validation rules for query parameters (GET /)
   */
  static validateQuery() {
    return [
      query('product_id')
        .optional()
        .toInt()
        .isInt({ min: 1 })
        .withMessage('product_id filter must be a positive integer'),

      query('size')
        .optional()
        .isIn(['XS', 'S', 'M', 'L', 'XL', 'XXL'])
        .withMessage('Invalid size filter'),

      query('page')
        .optional()
        .toInt()
        .isInt({ min: 1 })
        .withMessage('page must be an integer >= 1'),

      query('limit')
        .optional()
        .toInt()
        .isInt({ min: 1, max: 100 })
        .withMessage('limit must be between 1 and 100'),
    ];
  }
}

// Named export aliases for router middleware
export const productVariantValidation = ProductVariantValidator.create();
export const productVariantUpdateValidation = ProductVariantValidator.update();
export const variantIdParamValidation = ProductVariantValidator.validateIdParam();
export const productIdParamValidation = ProductVariantValidator.validateProductIdParam();
export const variantQueryValidation = ProductVariantValidator.validateQuery();
