import { Op } from 'sequelize';
import stripe from '../config/stripe.config.js';
import { Order } from '../models/order.model.js';
import { Product } from '../models/products.model.js';
import { Payment } from '../models/payment.model.js';
import { OrderItems } from '../models/order.items.model.js';
import { ApiError } from '../utils/ApiError.util.js';

/**
 * Create a Stripe Checkout Session for a pending order.
 */
export const createStripeCheckoutService = async (req) => {
  const { orderId } = req.body;
  const userId = req.user?.id;

  if (!userId) throw new ApiError('Unauthorized', 401);
  if (!orderId) throw new ApiError('orderId is required', 400);

  // Ensure the order belongs to the logged-in user
  const order = await Order.findOne({
    where: { id: orderId, user_id: userId },
  });

  if (!order) throw new ApiError('Order not found', 404);

  if (order.status === 'PAID') {
    throw new ApiError('This order has already been paid', 409);
  }

  if (order.status === 'FAILED' || order.status === 'CANCELLED') {
    throw new ApiError(`This order is ${order.status} and cannot be paid`, 400);
  }

  // Load order items
  const orderItems = await OrderItems.findAll({
    where: { order_id: order.id },
    order: [['id', 'ASC']],
  });

  if (orderItems.length === 0) {
    throw new ApiError('This order does not contain any items', 400);
  }

  // Load product information
  const productIds = [
    ...new Set(orderItems.map((item) => Number(item.product_id))),
  ];

  const products = await Product.findAll({
    where: { id: { [Op.in]: productIds } },
    attributes: ['id', 'title', 'thumbnail_url'],
    paranoid: false,
  });

  const productMap = new Map(products.map((p) => [Number(p.id), p]));

  // Validate items
  for (const item of orderItems) {
    const price = Number(item.price);
    const quantity = Number(item.quantity);

    if (!Number.isFinite(price) || price <= 0) {
      throw new ApiError(`Invalid price for order item ${item.id}`, 400);
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ApiError(`Invalid quantity for order item ${item.id}`, 400);
    }
  }

  const totalAmount = Number(order.total_amount);

  if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
    throw new ApiError('Order total amount is invalid', 400);
  }

  // Calculate item subtotal
  const itemsSubtotal = orderItems.reduce((total, item) => {
    return total + Number(item.price) * Number(item.quantity);
  }, 0);

  const expectedTotalCents = Math.round(totalAmount * 100);
  const itemsSubtotalCents = Math.round(itemsSubtotal * 100);

  // Build Stripe line items
  let lineItems;

  if (itemsSubtotalCents === expectedTotalCents) {
    // No discount — show each product line item
    lineItems = orderItems.map((item) => {
      const product = productMap.get(Number(item.product_id));
      const productData = {
        name: product?.title || `Product #${item.product_id}`,
      };

      if (
        product?.thumbnail_url &&
        /^https?:\/\//i.test(product.thumbnail_url)
      ) {
        productData.images = [product.thumbnail_url];
      }

      return {
        price_data: {
          currency: 'usd',
          product_data: productData,
          unit_amount: Math.round(Number(item.price) * 100),
        },
        quantity: Number(item.quantity),
      };
    });
  } else {
    // Discount applied — charge the final total as one line item
    lineItems = [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Order #${order.id}`,
            description:
              Number(order.discount_amount) > 0
                ? `Order payment including a $${Number(order.discount_amount).toFixed(2)} discount`
                : 'E-commerce order payment',
          },
          unit_amount: expectedTotalCents,
        },
        quantity: 1,
      },
    ];
  }

  // Find or create Payment record
  const [payment] = await Payment.findOrCreate({
    where: { order_id: order.id },
    defaults: {
      order_id: order.id,
      bank_id: null,
      method: 'STRIPE',
      amount: totalAmount,
      currency: 'usd',
      status: 'PENDING',
    },
  });

  if (payment.status === 'PAID') {
    throw new ApiError('Payment has already been completed', 409);
  }

  if (payment.status === 'REFUNDED') {
    throw new ApiError('This payment has already been refunded', 409);
  }

  // Create Stripe Checkout Session
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: lineItems,
    client_reference_id: String(order.id),
    customer_email: order.email,
    metadata: {
      order_id: String(order.id),
      payment_id: String(payment.id),
      user_id: String(userId),
    },
    payment_intent_data: {
      metadata: {
        order_id: String(order.id),
        payment_id: String(payment.id),
        user_id: String(userId),
      },
    },
    success_url:
      `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/success` +
      `?session_id={CHECKOUT_SESSION_ID}&order_id=${order.id}`,
    cancel_url:
      `${process.env.FRONTEND_URL || 'http://localhost:3000'}/payment/cancel` +
      `?order_id=${order.id}`,
  });

  // Update payment with session info (not PAID yet — webhook does that)
  await payment.update({
    bank_id: null,
    method: 'STRIPE',
    amount: totalAmount,
    currency: 'usd',
    status: 'PENDING',
    transaction_ref: session.id,
    stripe_session_id: session.id,
    stripe_payment_intent_id: null,
    paid_at: null,
  });

  return {
    orderId: order.id,
    paymentId: payment.id,
    sessionId: session.id,
    checkoutUrl: session.url,
    amount: totalAmount,
    currency: 'usd',
    paymentStatus: 'PENDING',
  };
};

/**
 * Get payment info for an order (user must own the order).
 */
export const getPaymentByOrderService = async (orderId, userId) => {
  const whereClause = { id: orderId };
  if (userId) whereClause.user_id = userId;

  const order = await Order.findOne({
    where: whereClause,
  });

  if (!order) throw new ApiError('Order not found', 404);

  const payment = await Payment.findOne({ where: { order_id: order.id } });

  if (!payment) throw new ApiError('Payment not found for this order', 404);

  // Auto-verify with Stripe API if DB status is PENDING
  if (payment.status === 'PENDING' && payment.stripe_session_id) {
    try {
      const session = await stripe.checkout.sessions.retrieve(
        payment.stripe_session_id,
      );
      if (session && session.payment_status === 'paid') {
        await payment.update({
          status: 'PAID',
          stripe_payment_intent_id: session.payment_intent || null,
          paid_at: new Date(),
        });
        await order.update({ status: 'PAID' });
        console.log(
          `✅ Auto-verified Order #${order.id} & Payment #${payment.id} as PAID via Stripe API`,
        );
      }
    } catch (err) {
      console.warn(
        `Stripe session verification warning for ${payment.stripe_session_id}:`,
        err.message,
      );
    }
  }

  return {
    orderId: order.id,
    orderStatus: order.status,
    paymentId: payment.id,
    paymentStatus: payment.status,
    method: payment.method,
    amount: payment.amount,
    currency: payment.currency,
    stripeSessionId: payment.stripe_session_id,
    stripePaymentIntentId: payment.stripe_payment_intent_id,
    paidAt: payment.paid_at,
  };
};

/**
 * Refund a payment via Stripe (ADMIN only).
 * Issues a full refund and marks payment as REFUNDED, order as CANCELLED.
 */
export const refundPaymentService = async (paymentId) => {
  const payment = await Payment.findByPk(paymentId, {
    include: [{ model: Order, as: 'order' }],
  });

  if (!payment) throw new ApiError('Payment not found', 404);

  if (payment.status !== 'PAID') {
    throw new ApiError(
      `Cannot refund a payment with status "${payment.status}". Only PAID payments can be refunded.`,
      400,
    );
  }

  if (!payment.stripe_payment_intent_id) {
    throw new ApiError(
      'No Stripe PaymentIntent ID found on this payment. Cannot process refund.',
      400,
    );
  }

  // Issue refund via Stripe
  const refund = await stripe.refunds.create({
    payment_intent: payment.stripe_payment_intent_id,
    reason: 'requested_by_customer',
  });

  if (refund.status !== 'succeeded' && refund.status !== 'pending') {
    throw new ApiError(
      `Stripe refund failed with status: ${refund.status}`,
      500,
    );
  }

  // Update payment status
  await payment.update({ status: 'REFUNDED' });

  // Update linked order status to CANCELLED
  if (payment.order) {
    await payment.order.update({ status: 'CANCELLED' });
  }

  return {
    refundId: refund.id,
    status: refund.status,
    amount: refund.amount / 100, // Convert from cents
    currency: refund.currency,
    paymentId: payment.id,
    orderId: payment.order_id,
  };
};

/**
 * Admin: Get all payments with optional filters.
 */
export const getAllPaymentsAdminService = async (filters = {}) => {
  const { status, page = 1, limit = 20, method } = filters;
  const whereClause = {};

  if (status) whereClause.status = status;
  if (method) whereClause.method = method;

  const offset = (Number(page) - 1) * Number(limit);

  const { count, rows } = await Payment.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: Order,
        as: 'order',
        attributes: ['id', 'status', 'total_amount', 'user_id', 'email'],
      },
    ],
    order: [['created_at', 'DESC']],
    limit: Number(limit),
    offset,
    distinct: true,
  });

  return {
    payments: rows,
    total: count,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(count / Number(limit)),
  };
};
