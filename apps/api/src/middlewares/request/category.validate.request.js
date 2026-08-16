import { body } from 'express-validator';

export const cateogryValidateRequest = [
  body('category_name')
    .if((value, { req }) => req.method === 'POST')
    .notEmpty()
    .withMessage('Category Name is missing'),
  body('slug')
    .optional()
    .trim()
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('slug must be lowercase kebab-case'),
  body('parent_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('parent_id must be a positive integer'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
  body('main_category').optional({ nullable: true }).isString(),
  body('subcategory').optional({ nullable: true }).isString(),
];
