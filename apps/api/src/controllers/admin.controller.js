import { getDashboardStatsService } from '../services/admin.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

/**
 * GET /v1/api/admin/dashboard
 * Returns aggregate analytics for the admin dashboard.
 * Query: ?start_date=2026-01-01&end_date=2026-12-31
 */
export const getDashboardController = async (req, res) => {
  try {
    const filters = {
      start_date: req.query.start_date,
      end_date: req.query.end_date,
    };
    const stats = await getDashboardStatsService(filters);
    sendSuccessResponse(res, stats, 'Dashboard stats fetched successfully');
  } catch (error) {
    sendErrorResponse(
      res,
      error.message || 'Failed to fetch stats',
      error.statusCode || 500,
    );
  }
};
