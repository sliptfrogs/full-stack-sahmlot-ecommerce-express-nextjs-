import { body } from 'express-validator';
import { CategoryEnum, SubcategoryEnum } from '../../constants/category.enum.js';

export const cateogryValidateRequest = [
  body('category_name').notEmpty().withMessage('Category Name is missing'),
  body('main_category')
    .optional({ nullable: true })
    .isIn(Object.values(CategoryEnum))
    .withMessage(`main_category must be one of: ${Object.values(CategoryEnum).join(', ')}`),
  body('subcategory')
    .optional({ nullable: true })
    .isIn(Object.values(SubcategoryEnum))
    .withMessage(`subcategory must be one of: ${Object.values(SubcategoryEnum).join(', ')}`),
];

