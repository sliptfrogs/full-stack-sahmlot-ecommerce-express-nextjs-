import {
  createCategoryService,
  destroyCategoryService,
  getCategoriesService,
  getCategoryService,
  updateCategoryService,
  getCategoryEnumsService,
} from '../services/category.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

export const createCategoryController = async (req, res) => {
  try {
    const category = await createCategoryService(req.body);
    sendSuccessResponse(res, category, 'Created');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

export const getCategoriesController = async (req, res) => {
  try {
    const categories = await getCategoriesService(req.query);
    sendSuccessResponse(res, categories, 'OK');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

export const getCategoryEnumsController = async (req, res) => {
  try {
    const enums = await getCategoryEnumsService();
    sendSuccessResponse(res, enums, 'OK');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

export const getCategoryController = async (req, res) => {
  try {
    const category = await getCategoryService(req.params.id);
    sendSuccessResponse(res, category, 'OK');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

export const destroyCategoryController = async (req, res) => {
  try {
    await destroyCategoryService(req.params.id);
    sendSuccessResponse(res, [], 'DELETED');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

export const updateCategoryController = async (req, res) => {
  try {
    const updateData = {
      name: req.body.category_name || req.body.name,
      ...(req.body.main_category && { main_category: req.body.main_category }),
      ...(req.body.subcategory && { subcategory: req.body.subcategory }),
      ...(req.body.slug && { slug: req.body.slug }),
    };
    const categoryUpdate = await updateCategoryService(req.params.id, updateData);
    sendSuccessResponse(res, categoryUpdate, 'UPDATED');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

