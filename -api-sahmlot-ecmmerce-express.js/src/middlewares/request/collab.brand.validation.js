import { body } from 'express-validator';

export const CollabBrandRequestValidation = [
  body('name')
    .notEmpty()
    .withMessage('Brand name is required')
    .isString()
    .withMessage('Brand name must be a string'),
  body('logo_url')
    .notEmpty()
    .withMessage('Logo URL is required')
    .isString()
    .withMessage('Logo URL must be a valid string'),
  body('category')
    .optional({ nullable: true })
    .isString()
    .withMessage('Category must be a string'),
  body('website_url')
    .optional({ nullable: true })
    .isString()
    .withMessage('Website URL must be a string'),
  body('is_active')
    .optional({ nullable: true })
    .isBoolean()
    .withMessage('is_active must be a boolean'),
  body('display_order')
    .optional({ nullable: true })
    .isInt()
    .withMessage('display_order must be an integer'),
];
