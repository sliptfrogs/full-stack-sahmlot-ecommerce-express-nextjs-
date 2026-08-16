import { Router } from 'express';
import {
  createProductController,
  destroyProductController,
  getPopularProductsController,
  getProductController,
  getProductsController,
  getProductsViaCategoryController,
  updateProductController,
  searchProductsController,
  getProductFilterOptionsController,
} from '../controllers/product.controller.js';
import {
  productUpdateValidation,
  productValidation,
} from '../middlewares/request/product.validate.request.js';
import { handleValidationError } from '../middlewares/handleValidationError.middleware.js';
import { protect } from '../middlewares/auth.middleware.js';
import { uploadProductImages } from '../middlewares/upload.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import {
  uploadProductThumbnail,
  uploadThumbnailToCloudinary,
} from '../middlewares/upload.single.middlware.js';

const productRoute = Router();

productRoute.post(
  '/',
  protect,
  authorizeRoles('ADMIN'),
  uploadProductThumbnail,
  uploadThumbnailToCloudinary,
  productValidation,
  handleValidationError,
  createProductController,
);

productRoute.get('/', getProductsController);
/**
 * GET /product/search - Search and filter products
 * Must be before /:id wildcard route
 * Query: ?q=&category_id=&brand_id=&collection_id=&status=&is_featured=&min_price=&max_price=&page=&limit=&sort_by=&sort_order=
 */
productRoute.get('/search', searchProductsController);
/**
 * GET /product/filter-options - Get dynamically available sizes, colors, price range, and categories for the filter modal
 * Must be before /:id wildcard route
 */
productRoute.get('/filter-options', getProductFilterOptionsController);
/**
 * Get Popular Products - Must be before /:id wildcard route
 */
productRoute.get('/popular', getPopularProductsController);
// productRoute.get('/category/:id',getProductsViaCategoryController)
productRoute.delete(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  destroyProductController,
);
productRoute.get('/:id', getProductController);
productRoute.patch(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  ...uploadProductImages,
  productUpdateValidation,
  handleValidationError,
  updateProductController,
);

export default productRoute;
