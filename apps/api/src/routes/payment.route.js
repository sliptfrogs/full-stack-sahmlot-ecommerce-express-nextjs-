import express from 'express';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import {
  createCheckoutController,
  getPaymentController,
  refundPaymentController,
  getAllPaymentsAdminController,
} from '../controllers/payment.controller.js';

const paymentRouter = express.Router();

/*
|--------------------------------------------------------------------------
| User Payment Routes
|--------------------------------------------------------------------------
*/

/**
 * POST /v1/api/payment/checkout
 *
 * Create a Stripe Checkout Session for a pending order.
 * Body: { "orderId": 1 }
 */
paymentRouter.post(
  '/checkout',
  protect,
  authorizeRoles('USER', 'ADMIN'),
  createCheckoutController,
);

/**
 * GET /v1/api/payment/order/:orderId
 *
 * Get the payment status for a specific order.
 * The logged-in user can only view their own order's payment.
 */
paymentRouter.get(
  '/order/:orderId',
  protect,
  authorizeRoles('USER', 'ADMIN'),
  getPaymentController,
);

/*
|--------------------------------------------------------------------------
| Admin Payment Routes
|--------------------------------------------------------------------------
*/

/**
 * GET /v1/api/payment/admin/all
 *
 * Admin: List all payments.
 * Query: ?status=PAID&method=STRIPE&page=1&limit=20
 */
paymentRouter.get(
  '/admin/all',
  protect,
  authorizeRoles('ADMIN'),
  getAllPaymentsAdminController,
);

/**
 * POST /v1/api/payment/refund
 *
 * Admin: Issue a full Stripe refund.
 * Body: { "paymentId": 1 }
 */
paymentRouter.post(
  '/refund',
  protect,
  authorizeRoles('ADMIN'),
  refundPaymentController,
);

export default paymentRouter;
