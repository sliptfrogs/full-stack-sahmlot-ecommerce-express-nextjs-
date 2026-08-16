import { Router } from 'express';
import {
  createCheckoutController,
  getAllCheckoutsController,
  getOrderByIdController,
  getAllOrdersAdminController,
  updateOrderStatusController,
} from '../controllers/order.controller.js';
import { checkoutValidation } from '../middlewares/request/checkout.validation.request.js';
import { handleValidationError } from '../middlewares/handleValidationError.middleware.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { body } from 'express-validator';

const orderRoute = Router();

/*
|--------------------------------------------------------------------------
| User Order Routes
|--------------------------------------------------------------------------
*/

/**
 * POST /v1/api/orders/checkout
 * Create an order from cart items (requires auth)
 */
orderRoute.post(
  '/checkout',
  protect,
  checkoutValidation,
  handleValidationError,
  createCheckoutController,
);

/**
 * GET /v1/api/orders/checkouts
 * Get all orders for the logged-in user
 */
orderRoute.get('/checkouts', protect, getAllCheckoutsController);

/**
 * GET /v1/api/orders/:orderId
 * Get a single order by ID (user can only see their own)
 */
orderRoute.get('/:orderId', protect, getOrderByIdController);

/*
|--------------------------------------------------------------------------
| Admin Order Routes
|--------------------------------------------------------------------------
*/

/**
 * GET /v1/api/orders/admin/all
 * Admin: list all orders with optional filters
 * Query: ?status=PAID&page=1&limit=20&user_id=&start_date=&end_date=
 */
orderRoute.get(
  '/admin/all',
  protect,
  authorizeRoles('ADMIN'),
  getAllOrdersAdminController,
);

/**
 * PATCH /v1/api/orders/admin/:orderId/status
 * Admin: update an order's status
 * Body: { "status": "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" }
 */
orderRoute.patch(
  '/admin/:orderId/status',
  protect,
  authorizeRoles('ADMIN'),
  [
    body('status')
      .notEmpty()
      .withMessage('Status is required')
      .isIn([
        'PENDING',
        'PAID',
        'PROCESSING',
        'SHIPPED',
        'DELIVERED',
        'CANCELLED',
        'FAILED',
      ])
      .withMessage('Invalid status value'),
  ],
  handleValidationError,
  updateOrderStatusController,
);

export default orderRoute;
