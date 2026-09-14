import { Op, fn, col, literal } from 'sequelize';
import { Order } from '../models/order.model.js';
import { Payment } from '../models/payment.model.js';
import { Product } from '../models/products.model.js';
import { User } from '../models/user.model.js';
import { OrderItems } from '../models/order.items.model.js';
import { ProductImage } from '../models/product.image.model.js';
import { ApiError } from '../utils/ApiError.util.js';

/**
 * Get overall dashboard statistics for the admin panel.
 */
export const getDashboardStatsService = async (filters = {}) => {
  try {
    const { start_date, end_date } = filters;

    const dateFilter = {};
    if (start_date || end_date) {
      dateFilter.createdAt = {};
      if (start_date) dateFilter.createdAt[Op.gte] = new Date(start_date);
      if (end_date) dateFilter.createdAt[Op.lte] = new Date(end_date);
    }

    // ── Revenue & Order Stats ────────────────────────────────────────────────
    const revenueResult = await Payment.findOne({
      where: { status: 'PAID', ...dateFilter },
      attributes: [
        [fn('COALESCE', fn('SUM', col('amount')), 0), 'totalRevenue'],
        [fn('COUNT', col('id')), 'totalPayments'],
      ],
      raw: true,
    });

    const totalRevenue = parseFloat(revenueResult?.totalRevenue || 0);
    const totalPayments = parseInt(revenueResult?.totalPayments || 0);

    // ── Order Counts by Status ───────────────────────────────────────────────
    const ordersByStatus = await Order.findAll({
      where: dateFilter,
      attributes: ['status', [fn('COUNT', col('id')), 'count']],
      group: ['status'],
      raw: true,
    });

    const orderStatusMap = ordersByStatus.reduce((acc, row) => {
      acc[row.status] = parseInt(row.count);
      return acc;
    }, {});

    const totalOrders = Object.values(orderStatusMap).reduce(
      (a, b) => a + b,
      0,
    );

    // ── User Stats ───────────────────────────────────────────────────────────
    const totalUsers = await User.count({ where: dateFilter });

    const newUsersThisMonth = await User.count({
      where: {
        createdAt: {
          [Op.gte]: new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            1,
          ),
        },
      },
    });

    // ── Product Stats ────────────────────────────────────────────────────────
    const totalProducts = await Product.count();

    const activeProducts = await Product.count({ where: { status: 'ACTIVE' } });

    // ── Top Selling Products ─────────────────────────────────────────────────
    const topProducts = await Product.findAll({
      include: [
        {
          model: OrderItems,
          as: 'orderItems',
          attributes: [],
          required: true,
          include: [
            {
              model: Order,
              as: 'order',
              attributes: [],
              required: true,
              where: { status: 'PAID' },
            },
          ],
        },
        {
          model: ProductImage,
          as: 'images',
          attributes: ['image_url'],
          separate: true,
          limit: 1,
        },
      ],
      attributes: [
        'id',
        'title',
        'thumbnail_url',
        [
          fn('COALESCE', fn('SUM', col('orderItems.quantity')), 0),
          'total_sold',
        ],
        [
          fn(
            'COALESCE',
            fn(
              'SUM',
              literal('"orderItems"."price" * "orderItems"."quantity"'),
            ),
            0,
          ),
          'total_revenue',
        ],
      ],
      group: [col('Product.id')],
      order: [[literal('"total_sold"'), 'DESC']],
      limit: 10,
      subQuery: false,
    });

    // ── Monthly Revenue (last 6 months) ─────────────────────────────────────
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyRevenue = await Payment.findAll({
      where: {
        status: 'PAID',
        created_at: { [Op.gte]: sixMonthsAgo },
      },
      attributes: [
        [fn('DATE_TRUNC', 'month', col('created_at')), 'month'],
        [fn('SUM', col('amount')), 'revenue'],
        [fn('COUNT', col('id')), 'orders'],
      ],
      group: [fn('DATE_TRUNC', 'month', col('created_at'))],
      order: [[fn('DATE_TRUNC', 'month', col('created_at')), 'ASC']],
      raw: true,
    });

    return {
      overview: {
        totalRevenue,
        totalOrders,
        totalUsers,
        totalProducts,
        activeProducts,
        newUsersThisMonth,
        totalPayments,
      },
      ordersByStatus: orderStatusMap,
      topProducts,
      monthlyRevenue,
    };
  } catch (error) {
    throw new ApiError(error.message || 'Failed to fetch dashboard stats', 500);
  }
};
