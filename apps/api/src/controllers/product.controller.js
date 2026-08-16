import {
  createProductService,
  destroyProductService,
  getAllProductsViaCategoryService,
  getPopularProductsService,
  getProductByIdService,
  getProductsService,
  updateProductService,
  searchProductsService,
  getProductFilterOptionsService,
} from '../services/product.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

export const createProductController = async (req, res) => {
  try {
    await createProductService(req);

    sendSuccessResponse(res, [], 'Created');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};
export const getProductsController = async (req, res) => {
  try {
    const products = Object.keys(req.query).length
      ? await searchProductsService(req.query)
      : await getProductsService();
    sendSuccessResponse(res, products, 'Success');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

export const getProductsViaCategoryController = async (req, res) => {
  try {
    const categoryId = req.params.id;
    const products = await getAllProductsViaCategoryService(categoryId);
    sendSuccessResponse(
      res,
      products,
      `Product with category ${categoryId} fetched`,
    );
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode);
  }
};

export const getProductController = async (req, res) => {
  try {
    const product = await getProductByIdService(req.params.id);

    sendSuccessResponse(res, product, 'Success');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode);
  }
};
export const updateProductController = async (req, res) => {
  try {
    const updatedProduct = await updateProductService(req.params.id, req);
    sendSuccessResponse(res, updatedProduct, 'Product updated successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};
export const destroyProductController = async (req, res) => {
  try {
    await destroyProductService(req.params.id);
    sendSuccessResponse(res, [], 'Product Deleted');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode);
  }
};
/**
 * Get Popular Products
 */
export const getPopularProductsController = async (req, res) => {
  try {
    const popularProducts = await getPopularProductsService();
    sendSuccessResponse(res, popularProducts, 'Success');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode);
  }
};

/**
 * Search & filter products
 * GET /product/search?q=&category_id=&brand_id=&min_price=&max_price=&size=&color=&sort_by=&page=&limit=
 */
export const searchProductsController = async (req, res) => {
  try {
    const result = await searchProductsService(req.query);
    sendSuccessResponse(res, result, 'Products fetched successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

/**
 * Get available filter options / facets for UI filter drawer
 * GET /product/filter-options
 */
export const getProductFilterOptionsController = async (req, res) => {
  try {
    const options = await getProductFilterOptionsService(req.query);
    sendSuccessResponse(res, options, 'Filter options fetched successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};
