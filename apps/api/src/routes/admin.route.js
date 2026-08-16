import { Router } from 'express';
import { getDashboardController } from '../controllers/admin.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const adminRouter = Router();

/**
 * GET /v1/api/admin/dashboard
 * Admin: Returns analytics overview — revenue, orders, top products, monthly chart data.
 * Query: ?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
 */
adminRouter.get(
  '/dashboard',
  protect,
  authorizeRoles('ADMIN'),
  getDashboardController,
);

export default adminRouter;
