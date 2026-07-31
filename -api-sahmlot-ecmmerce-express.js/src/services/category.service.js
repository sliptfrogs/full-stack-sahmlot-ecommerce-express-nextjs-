import { Category } from '../models/index.js';
import { ApiError } from '../utils/ApiError.util.js';
import {
  CategoryEnum,
  SubcategoryEnum,
  CATEGORY_MENU_HIERARCHY,
} from '../constants/category.enum.js';

export const createCategoryService = async (categoryInput) => {
  try {
    const data = typeof categoryInput === 'string'
      ? { name: categoryInput }
      : categoryInput;

    const categoryName = data.category_name || data.name;

    const [category, created] = await Category.findOrCreate({
      where: {
        name: categoryName,
      },
      defaults: {
        name: categoryName,
        main_category: data.main_category || null,
        subcategory: data.subcategory || null,
        slug: data.slug || categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      },
    });
    if (!created) {
      throw new ApiError('Category Already Exist', 409);
    }

    return category;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

export const getCategoriesService = async (query = {}) => {
  try {
    const whereCondition = {};
    if (query.main_category) {
      whereCondition.main_category = query.main_category;
    }
    if (query.subcategory) {
      whereCondition.subcategory = query.subcategory;
    }

    const categories = await Category.findAll({
      where: whereCondition,
    });

    return categories;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

export const getCategoryService = async (id) => {
  try {
    const category = await Category.findOne({
      where: {
        id,
      },
    });

    if (!category) {
      throw new ApiError('Category not found', 404);
    }
    return category;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

export const getCategoryEnumsService = async () => {
  return {
    categories: CategoryEnum,
    subcategories: SubcategoryEnum,
    hierarchy: CATEGORY_MENU_HIERARCHY,
  };
};

export const destroyCategoryService = async (id) => {
  try {
    const category = await Category.findByPk(id);

    if (!category) {
      throw new ApiError('Category Not Found', 404);
    }
    await category.destroy();
    return;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

export const updateCategoryService = async (id, updateData) => {
  try {
    const category = await Category.findByPk(id);

    if (!category) {
      throw new ApiError('Category Not Found', 404);
    }
    await category.update(updateData);
    return category;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

