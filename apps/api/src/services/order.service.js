import stripe from '../config/stripe.config.js';
import { sequelize } from '../config/SequelizeORM.js';
import { Product } from '../models/products.model.js';
import { Order } from '../models/order.model.js';
import { OrderItems } from '../models/order.items.model.js';
import { ApiError } from '../utils/ApiError.util.js';
import { Payment } from '../models/payment.model.js';
import { Category } from '../models/category.model.js';
import { ProductImage } from '../models/product.image.model.js';
import { CartItems } from '../models/cart.items.model.js';
import { Cart } from '../models/cart.model.js';
import {
  Brand,
  Coupon,
  ProductVariant,
  Reviews,
  User,
  UserProfile,
} from '../models/index.js';
import { Op } from 'sequelize';

export const CreateCheckoutService = async (req) => {
  const t = await sequelize.transaction();

  try {
    const {
      items,
      payment_method,
      coupon_code,
      // Shipping / contact info — required by the Order model
      email,
      phone,
      shipping_first_name,
      shipping_last_name,
      shipping_address,
      shipping_city,
      shipping_state,
      shipping_zip_code,
      shipping_country,
      notes,
    } = req.body;

    const userId = req.user.id;

    // 1️⃣ Validate required input
    if (!payment_method) {
      throw new ApiError('Payment method is required', 400);
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new ApiError('Items array is required', 400);
    }

    if (!email) throw new ApiError('Email is required', 400);
    if (!phone) throw new ApiError('Phone is required', 400);
    if (!shipping_first_name)
      throw new ApiError('Shipping first name is required', 400);
    if (!shipping_last_name)
      throw new ApiError('Shipping last name is required', 400);
    if (!shipping_address)
      throw new ApiError('Shipping address is required', 400);
    if (!shipping_city) throw new ApiError('Shipping city is required', 400);

    // 2️⃣ Find or create active cart for the user
    const [cart] = await Cart.findOrCreate({
      where: { user_id: userId, status: 'ACTIVE' },
      defaults: { user_id: userId, status: 'ACTIVE' },
      transaction: t,
    });

    // 3️⃣ Extract product IDs
    const productIds = items.map((i) => Number(i.product_id));

    // 4️⃣ Auto-sync items into CartItems so instant checkout never fails
    for (const item of items) {
      const pId = Number(item.product_id);
      const qty = Number(item.quantity) || 1;
      if (!pId) continue;

      const [cItem, created] = await CartItems.findOrCreate({
        where: { cart_id: cart.id, product_id: pId },
        defaults: {
          cart_id: cart.id,
          product_id: pId,
          quantity: qty,
          price_at_time: 0,
        },
        transaction: t,
      });

      if (!created && Number(cItem.quantity) < qty) {
        cItem.quantity = qty;
        await cItem.save({ transaction: t });
      }
    }

    // Fetch synced cart items for checkout
    const cartItems = await CartItems.findAll({
      where: {
        cart_id: cart.id,
        product_id: productIds,
      },
      transaction: t,
    });

    // 5️⃣ Fetch products with row lock (no outer join)
    const products = await Product.findAll({
      where: { id: productIds },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const existingIds = products.map((p) => p.id);

    const missingIds = productIds.filter((id) => !existingIds.includes(id));

    if (missingIds.length > 0) {
      throw new ApiError(`Product not found: ${missingIds.join(', ')}`, 404);
    }

    // Fetch product variants separately to avoid PostgreSQL outer join lock error
    const variants = await ProductVariant.findAll({
      where: { product_id: productIds },
      transaction: t,
      lock: t.LOCK.UPDATE, // Lock to prevent race condition during stock check
    });

    products.forEach((p) => {
      p.variants = variants.filter((v) => v.product_id === p.id);
    });

    // 🔴 Stock Validation 🔴
    for (const cartItem of cartItems) {
      let activeVariant = null;
      if (cartItem.variant_id) {
        activeVariant = variants.find((v) => v.id === cartItem.variant_id);
      } else {
        activeVariant = variants.find((v) => v.product_id === cartItem.product_id && v.is_default) || variants.find((v) => v.product_id === cartItem.product_id);
      }

      if (activeVariant) {
        if (Number(activeVariant.stock_quantity) < Number(cartItem.quantity)) {
          throw new ApiError(`Insufficient stock for one or more items.`, 400);
        }
      }
    }

    const getUnitPrice = (product, cartItem) => {
      // 1. Prefer product's actual price from Product table (in dollars)
      if (product && Number(product.price) > 0) {
        return Number(product.price);
      }

      // 2. Product's price_cents
      if (product && Number(product.price_cents) > 0) {
        return Number(product.price_cents) / 100;
      }

      // 3. Variant price_cents
      const variant =
        product?.variants?.find((item) => item.is_default === true) ??
        product?.variants?.[0];
      if (variant && Number(variant.price_cents) > 0) {
        return Number(variant.price_cents) / 100;
      }

      // 4. Cart item price_at_time (stored in cents)
      if (cartItem && Number(cartItem.price_at_time) > 0) {
        const val = Number(cartItem.price_at_time);
        const qty = Number(cartItem.quantity) || 1;
        // If stored as cents (e.g. 4999), convert to dollars (49.99)
        return val > 100 ? val / qty / 100 : val;
      }

      return 0;
    };

    // 6️⃣ Calculate totals
    let totalAmount = 0;
    let subtotal_amount = 0;

    for (const cartItem of cartItems) {
      const product = products.find((p) => p.id === cartItem.product_id);

      const price = getUnitPrice(product, cartItem);
      const discount = Number(product?.discount_percentage) || 0;

      const discountedPrice = price * (1 - discount / 100);

      totalAmount += discountedPrice * cartItem.quantity;
      subtotal_amount += price * cartItem.quantity;
    }

    totalAmount = Number(totalAmount.toFixed(2));
    subtotal_amount = Number(subtotal_amount.toFixed(2));

    // 7️⃣ Coupon logic
    let coupon_price_in_fixed = 0;
    let coupondiscount = null;

    if (coupon_code) {
      coupondiscount = await Coupon.findOne({
        where: { code: coupon_code },
        transaction: t,
      });

      if (!coupondiscount) {
        throw new ApiError('Invalid coupon code', 400);
      }

      if (coupondiscount.discount_type === 'FIXED') {
        coupon_price_in_fixed = Number(coupondiscount.discount_value);
      } else {
        coupon_price_in_fixed =
          (Number(coupondiscount.discount_value) / 100) * totalAmount;
      }
    }

    coupon_price_in_fixed = Number(coupon_price_in_fixed.toFixed(2));

    totalAmount = totalAmount - coupon_price_in_fixed;

    if (totalAmount < 0) totalAmount = 0;

    // 8️⃣ Create Order (with shipping fields)
    const order = await Order.create(
      {
        user_id: userId,
        payment_method,
        total_amount: totalAmount,
        subtotal_amount,
        discount_amount: subtotal_amount - totalAmount,
        coupon_id: coupondiscount ? coupondiscount.id : null,
        status: 'PENDING',
        // Contact & shipping
        email,
        phone,
        shipping_first_name,
        shipping_last_name,
        shipping_address,
        shipping_city,
        shipping_state: shipping_state || null,
        shipping_zip_code: shipping_zip_code || null,
        shipping_country: shipping_country || null,
        notes: notes || null,
      },
      { transaction: t },
    );

    // 9️⃣ Create Order Items
    const orderItemsData = cartItems.map((cartItem) => {
      const product = products.find((p) => p.id === cartItem.product_id);
      const unitPrice = getUnitPrice(product, cartItem);

      return {
        order_id: order.id,
        product_id: product.id,
        variant_id: cartItem.variant_id || null,
        price: unitPrice,
        quantity: cartItem.quantity,
      };
    });

    await OrderItems.bulkCreate(orderItemsData, { transaction: t });

    // 🔟 Remove only checked-out items from cart
    await CartItems.destroy({
      where: {
        cart_id: cart.id,
        product_id: productIds,
      },
      transaction: t,
    });

    // 🔥 Commit transaction
    await t.commit();

    return {
      id: order.id,
      orderId: order.id,
      payment_method: order.payment_method,
      total_amount: order.total_amount,
      subtotal_amount: order.subtotal_amount,
      status: order.status,
      email: order.email,
    };
  } catch (error) {
    await t.rollback();
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

export const GetUserOrderService = async (id) => {
  try {
    const checkouts = await Order.findAll({
      where: {
        user_id: id,
      },

      include: [
        {
          model: OrderItems,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              include: [
                {
                  model: Category,
                  as: 'category',
                  attributes: ['id', 'name'],
                  required: false,
                },
                {
                  model: Brand,
                  as: 'brand',
                  attributes: ['id', 'name'],
                  required: false,
                },
                {
                  model: Reviews,
                  as: 'reviews',
                  attributes: ['rating', 'comment'],
                  required: false,
                  include: [
                    {
                      model: User,
                      as: 'user',
                      attributes: ['id', 'email'],
                      required: false,
                      include: [
                        {
                          model: UserProfile,
                          as: 'profile',
                          attributes: ['first_name', 'last_name'],
                          required: false,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          model: Payment,
          as: 'payment',
          required: false,
        },
      ],

      order: [['createdAt', 'DESC']],
      distinct: true,
    });

    return checkouts;
  } catch (error) {
    throw new ApiError(
      error.message || 'Something went wrong',
      error.statusCode || 500,
    );
  }
};

export const GetOrderByIdService = async (orderId, userId) => {
  try {
    const whereClause = { id: orderId };

    // Regular users can only view their own orders
    if (userId) {
      whereClause.user_id = userId;
    }

    const order = await Order.findOne({
      where: whereClause,
      include: [
        {
          model: OrderItems,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'title', 'thumbnail_url'],
              include: [
                {
                  model: Category,
                  as: 'category',
                  attributes: ['id', 'name'],
                  required: false,
                },
                {
                  model: Brand,
                  as: 'brand',
                  attributes: ['id', 'name'],
                  required: false,
                },
              ],
            },
          ],
        },
        {
          model: Payment,
          as: 'payment',
          required: false,
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email'],
          include: [
            {
              model: UserProfile,
              as: 'profile',
              attributes: ['first_name', 'last_name'],
              required: false,
            },
          ],
        },
      ],
    });

    if (!order) {
      throw new ApiError('Order not found', 404);
    }

    return order;
  } catch (error) {
    throw new ApiError(
      error.message || 'Failed to fetch order',
      error.statusCode || 500,
    );
  }
};

export const GetAllOrdersAdminService = async (filters = {}) => {
  try {
    const {
      status,
      page = 1,
      limit = 20,
      user_id,
      start_date,
      end_date,
      sort_by = 'createdAt',
      sort_order = 'DESC',
    } = filters;

    const whereClause = {};

    if (status) whereClause.status = status;
    if (user_id) whereClause.user_id = user_id;

    if (start_date || end_date) {
      whereClause.createdAt = {};
      if (start_date) whereClause.createdAt[Op.gte] = new Date(start_date);
      if (end_date) whereClause.createdAt[Op.lte] = new Date(end_date);
    }

    const offset = (Number(page) - 1) * Number(limit);

    const { count, rows } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: OrderItems,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'title', 'thumbnail_url'],
            },
          ],
        },
        {
          model: Payment,
          as: 'payment',
          required: false,
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email'],
          include: [
            {
              model: UserProfile,
              as: 'profile',
              attributes: ['first_name', 'last_name'],
              required: false,
            },
          ],
        },
      ],
      order: [[sort_by, sort_order.toUpperCase()]],
      limit: Number(limit),
      offset,
      distinct: true,
    });

    // Auto-verify pending Stripe orders with Stripe API
    for (const order of rows) {
      if (order.status === 'PENDING' && order.payment?.stripe_session_id) {
        try {
          const session = await stripe.checkout.sessions.retrieve(
            order.payment.stripe_session_id,
          );
          if (session && session.payment_status === 'paid') {
            await order.update({ status: 'PAID' });
            if (order.payment) {
              await order.payment.update({
                status: 'PAID',
                stripe_payment_intent_id: session.payment_intent || null,
                paid_at: new Date(),
              });
            }
            order.status = 'PAID';
            console.log(
              `✅ Admin Orders: Auto-verified Order #${order.id} as PAID via Stripe API`,
            );
          }
        } catch (err) {
          // Stripe verification warning ignored
        }
      }
    }

    return {
      orders: rows,
      total: count,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(count / Number(limit)),
    };
  } catch (error) {
    throw new ApiError(
      error.message || 'Failed to fetch orders',
      error.statusCode || 500,
    );
  }
};

export const UpdateOrderStatusService = async (orderId, newStatus) => {
  try {
    const order = await Order.findByPk(orderId);

    if (!order) {
      throw new ApiError('Order not found', 404);
    }

    const validStatuses = [
      'PENDING',
      'PAID',
      'PROCESSING',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
      'FAILED',
    ];

    const upperStatus = newStatus.toUpperCase();

    if (!validStatuses.includes(upperStatus)) {
      throw new ApiError(
        `Invalid status '${newStatus}'. Allowed: ${validStatuses.join(', ')}`,
        400,
      );
    }

    await order.update({ status: upperStatus });

    // Also update associated payment status if present
    const payment = await Payment.findOne({ where: { order_id: orderId } });
    if (payment) {
      if (upperStatus === 'PAID' || upperStatus === 'DELIVERED') {
        await payment.update({
          status: 'PAID',
          paid_at: payment.paid_at || new Date(),
        });
      } else if (upperStatus === 'CANCELLED') {
        await payment.update({ status: 'CANCELLED' });
      } else if (upperStatus === 'FAILED') {
        await payment.update({ status: 'FAILED' });
      }
    }

    return order;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};
