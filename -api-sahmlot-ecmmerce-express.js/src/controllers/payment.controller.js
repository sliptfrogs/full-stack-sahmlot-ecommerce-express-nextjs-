import {
  createStripeCheckoutService,
  getPaymentByOrderService,
  refundPaymentService,
  getAllPaymentsAdminService,
} from '../services/payment.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

/**
 * POST /v1/api/payment/checkout
 * Create a Stripe Checkout Session for an existing order.
 * Body: { orderId }
 */
export const createCheckoutController = async (req, res) => {
  try {
    const data = await createStripeCheckoutService(req);
    return res.status(201).json({
      success: true,
      message: 'Stripe Checkout Session created successfully',
      data,
    });
  } catch (error) {
    console.error('Payment checkout error:', error);
    return sendErrorResponse(
      res,
      error.message || 'Unable to create Stripe Checkout Session',
      error.statusCode || 500,
    );
  }
};

/**
 * GET /v1/api/payment/order/:orderId
 * Get payment status for an order (user must own the order).
 */
export const getPaymentController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user?.id;

    const data = await getPaymentByOrderService(orderId, userId);
    return sendSuccessResponse(res, data, 'Payment retrieved successfully');
  } catch (error) {
    return sendErrorResponse(
      res,
      error.message || 'Unable to retrieve payment',
      error.statusCode || 500,
    );
  }
};

/**
 * POST /v1/api/payment/refund
 * Admin: Issue a full Stripe refund for a completed payment.
 * Body: { paymentId }
 */
export const refundPaymentController = async (req, res) => {
  try {
    const { paymentId } = req.body;

    if (!paymentId) {
      return sendErrorResponse(res, 'paymentId is required', 400);
    }

    const data = await refundPaymentService(paymentId);
    return sendSuccessResponse(res, data, 'Refund issued successfully');
  } catch (error) {
    console.error('Refund error:', error);
    return sendErrorResponse(
      res,
      error.message || 'Unable to process refund',
      error.statusCode || 500,
    );
  }
};

/**
 * GET /v1/api/payment/admin/all
 * Admin: List all payments with optional filters.
 * Query: ?status=PAID&method=STRIPE&page=1&limit=20
 */
export const getAllPaymentsAdminController = async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      method: req.query.method,
      page: req.query.page,
      limit: req.query.limit,
    };
    const data = await getAllPaymentsAdminService(filters);
    return sendSuccessResponse(res, data, 'All payments fetched successfully');
  } catch (error) {
    return sendErrorResponse(
      res,
      error.message || 'Unable to fetch payments',
      error.statusCode || 500,
    );
  }
};
