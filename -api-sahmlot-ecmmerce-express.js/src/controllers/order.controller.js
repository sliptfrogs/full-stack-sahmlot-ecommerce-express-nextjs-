import {
  CreateCheckoutService,
  GetUserOrderService,
  GetOrderByIdService,
  GetAllOrdersAdminService,
  UpdateOrderStatusService,
} from '../services/order.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

export const createCheckoutController = async (req, res) => {
  try {
    const order = await CreateCheckoutService(req);
    sendSuccessResponse(res, order, 'Order created successfully', 201);
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const getAllCheckoutsController = async (req, res) => {
  try {
    const checkouts = await GetUserOrderService(req.user.id);
    sendSuccessResponse(res, checkouts, 'User orders fetched successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const getOrderByIdController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await GetOrderByIdService(orderId, req.user.id);
    sendSuccessResponse(res, order, 'Order fetched successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const getAllOrdersAdminController = async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      page: req.query.page,
      limit: req.query.limit,
      user_id: req.query.user_id,
      start_date: req.query.start_date,
      end_date: req.query.end_date,
      sort_by: req.query.sort_by,
      sort_order: req.query.sort_order,
    };
    const result = await GetAllOrdersAdminService(filters);
    sendSuccessResponse(res, result, 'All orders fetched successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const updateOrderStatusController = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status) {
      return sendErrorResponse(res, 'Status is required', 400);
    }

    const order = await UpdateOrderStatusService(orderId, status);
    sendSuccessResponse(res, order, `Order status updated to ${status}`);
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};
