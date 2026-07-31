import { Router } from 'express';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { handleValidationError } from '../middlewares/handleValidationError.middleware.js';
import {
  createProductVariantController,
  getAllProductVariantsController,
  getProductVariantByIdController,
  getVariantsByProductIdController,
  updateProductVariantController,
  deleteProductVariantController,
} from '../controllers/product.variant.controller.js';
import { ProductVariantValidator } from '../middlewares/request/product.variant.validate.request.js';

const pVariantRouter = Router();

/**
 * READ — Get All Product Variants (filterable: ?product_id=&color=&size=&is_active=&page=&limit=)
 * GET /v1/api/product-variant
 */
pVariantRouter.get(
  '/',
  ProductVariantValidator.validateQuery(),
  handleValidationError,
  getAllProductVariantsController,
);

/**
 * READ — Get All Variants for a specific Product
 * GET /v1/api/product-variant/product/:productId
 */
pVariantRouter.get(
  '/product/:productId',
  ProductVariantValidator.validateProductIdParam(),
  handleValidationError,
  getVariantsByProductIdController,
);

/**
 * READ — Get Single Variant by ID
 * GET /v1/api/product-variant/:id
 */
pVariantRouter.get(
  '/:id',
  ProductVariantValidator.validateIdParam(),
  handleValidationError,
  getProductVariantByIdController,
);

/**
 * CREATE — Create Product Variant (Admin)
 * POST /v1/api/product-variant
 */
pVariantRouter.post(
  '/',
  protect,
  authorizeRoles('ADMIN'),
  ProductVariantValidator.create(),
  handleValidationError,
  createProductVariantController,
);

/**
 * UPDATE — Update Product Variant by ID (Admin)
 * PATCH /v1/api/product-variant/:id
 */
pVariantRouter.patch(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  ProductVariantValidator.update(),
  handleValidationError,
  updateProductVariantController,
);

/**
 * DELETE — Delete Product Variant by ID (Admin)
 * DELETE /v1/api/product-variant/:id
 */
pVariantRouter.delete(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  ProductVariantValidator.validateIdParam(),
  handleValidationError,
  deleteProductVariantController,
);

export default pVariantRouter;
