import {
  CreateProductVariantService,
  getAllProductVariantsService,
  getProductVariantByIdService,
  getVariantsByProductIdService,
  updateProductVariantService,
  deleteProductVariantService,
} from '../services/productVariant.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

/**
 * CREATE Variant (Admin)
 * POST /v1/api/product-variant
 */
export const createProductVariantController = async (req, res) => {
  try {
    const variant = await CreateProductVariantService(req.body);

    return sendSuccessResponse(
      res,
      variant,
      'Product variant created successfully',
      201,
    );
  } catch (error) {
    return sendErrorResponse(
      res,
      error.message,
      error.statusCode || 500,
      error,
    );
  }
};

/**
 * GET All Variants with filters & pagination
 * GET /v1/api/product-variant?product_id=&color=&size=&is_active=&page=&limit=
 */
export const getAllProductVariantsController = async (req, res) => {
  try {
    const result = await getAllProductVariantsService(req.query);
    return sendSuccessResponse(
      res,
      result,
      'Product variants retrieved successfully',
    );
  } catch (error) {
    return sendErrorResponse(
      res,
      error.message,
      error.statusCode || 500,
    );
  }
};

/**
 * GET Single Variant by ID
 * GET /v1/api/product-variant/:id
 */
export const getProductVariantByIdController = async (req, res) => {
  try {
    const variant = await getProductVariantByIdService(req.params.id);
    return sendSuccessResponse(
      res,
      variant,
      'Product variant retrieved successfully',
    );
  } catch (error) {
    return sendErrorResponse(
      res,
      error.message,
      error.statusCode || 500,
    );
  }
};

/**
 * GET All Variants for a specific Product
 * GET /v1/api/product-variant/product/:productId
 */
export const getVariantsByProductIdController = async (req, res) => {
  try {
    const variants = await getVariantsByProductIdService(req.params.productId);
    return sendSuccessResponse(
      res,
      variants,
      'Product variants retrieved successfully',
    );
  } catch (error) {
    return sendErrorResponse(
      res,
      error.message,
      error.statusCode || 500,
    );
  }
};

/**
 * UPDATE Variant by ID (Admin)
 * PATCH /v1/api/product-variant/:id
 */
export const updateProductVariantController = async (req, res) => {
  try {
    const variant = await updateProductVariantService(req.params.id, req.body);
    return sendSuccessResponse(
      res,
      variant,
      'Product variant updated successfully',
    );
  } catch (error) {
    return sendErrorResponse(
      res,
      error.message,
      error.statusCode || 500,
    );
  }
};

/**
 * DELETE Variant by ID (Admin)
 * DELETE /v1/api/product-variant/:id
 */
export const deleteProductVariantController = async (req, res) => {
  try {
    const result = await deleteProductVariantService(req.params.id);
    return sendSuccessResponse(
      res,
      result,
      'Product variant deleted successfully',
    );
  } catch (error) {
    return sendErrorResponse(
      res,
      error.message,
      error.statusCode || 500,
    );
  }
};
