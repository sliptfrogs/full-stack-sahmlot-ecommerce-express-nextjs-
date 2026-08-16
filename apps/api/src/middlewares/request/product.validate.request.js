import { body, param } from 'express-validator';

export const productValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isString()
    .withMessage('Title must be a string'),

  body('slug')
    .trim()
    .notEmpty()
    .withMessage('Slug is required')
    .isString()
    .withMessage('Slug must be a string'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string'),

  body('category_id')
    .notEmpty()
    .withMessage('Category is required')
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),

  body('main_category')
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .withMessage('Main Category must be a string'),

  body('brand_id')
    .notEmpty()
    .withMessage('Brand is required')
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Brand ID must be a positive integer'),

  body('collection_id')
    .optional({ nullable: true })
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Collection ID must be a positive integer'),

  body('created_by')
    .optional({ nullable: true })
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Created By must be a positive integer'),

  body('material')
    .optional()
    .isString()
    .withMessage('Material must be a string'),

  body('fit')
    .optional()
    .isString()
    .withMessage('Fit must be a string'),

  body('fabric_weight')
    .optional()
    .isString()
    .withMessage('Fabric weight must be a string'),

  body('care_instruction')
    .optional()
    .isString()
    .withMessage('Care instruction must be a string'),

  body('shipping_info')
    .optional()
    .isString()
    .withMessage('Shipping info must be a string'),

  body('return_policy')
    .optional()
    .isString()
    .withMessage('Return policy must be a string'),

  body('minimum_order_quantity')
    .optional()
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Minimum order quantity must be at least 1'),

  body('status')
    .optional()
    .isIn(['DRAFT', 'ACTIVE', 'ARCHIVED'])
    .withMessage('Invalid product status'),

  body('is_featured')
    .optional()
    .isBoolean()
    .withMessage('is_featured must be true or false'),

  body('price_cents')
    .optional({ nullable: true })
    .toInt()
    .isInt({ min: 0 })
    .withMessage('Price must be a non-negative integer in cents'),

  body('compare_at_price_cents')
    .optional({ nullable: true })
    .toInt()
    .isInt({ min: 0 })
    .withMessage('Compare at price must be a non-negative integer in cents'),
];

export const productUpdateValidation = [
  param('id')
    .notEmpty()
    .withMessage('Product ID parameter is required')
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),

  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isString()
    .withMessage('Title must be a string'),

  body('slug')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Slug cannot be empty')
    .isString()
    .withMessage('Slug must be a string'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string'),

  body('category_id')
    .optional()
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),

  body('main_category')
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .withMessage('Main Category must be a string'),

  body('brand_id')
    .optional()
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Brand ID must be a positive integer'),

  body('collection_id')
    .optional({ nullable: true })
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Collection ID must be a positive integer'),

  body('material')
    .optional()
    .isString()
    .withMessage('Material must be a string'),

  body('fit')
    .optional()
    .isString()
    .withMessage('Fit must be a string'),

  body('fabric_weight')
    .optional()
    .isString()
    .withMessage('Fabric weight must be a string'),

  body('care_instruction')
    .optional()
    .isString()
    .withMessage('Care instruction must be a string'),

  body('shipping_info')
    .optional()
    .isString()
    .withMessage('Shipping info must be a string'),

  body('return_policy')
    .optional()
    .isString()
    .withMessage('Return policy must be a string'),

  body('minimum_order_quantity')
    .optional()
    .toInt()
    .isInt({ min: 1 })
    .withMessage('Minimum order quantity must be at least 1'),

  body('status')
    .optional()
    .isIn(['DRAFT', 'ACTIVE', 'ARCHIVED'])
    .withMessage('Invalid product status'),

  body('is_featured')
    .optional()
    .isBoolean()
    .withMessage('is_featured must be true or false'),
];
