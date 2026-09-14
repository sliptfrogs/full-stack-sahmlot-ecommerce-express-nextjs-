import { Router } from 'express';
import {
  getNavigationMenusController,
  getAllNavigationMenusAdminController,
  createNavigationMenuController,
  updateNavigationMenuController,
  deleteNavigationMenuController,
  reorderNavigationMenusController,
} from '../controllers/navigation.menu.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';

const navigationMenuRouter = Router();

// Public route for storefront dynamic header navigation
navigationMenuRouter.get('/', getNavigationMenusController);

// Admin routes
navigationMenuRouter.get(
  '/admin',
  protect,
  authorizeRoles('ADMIN'),
  getAllNavigationMenusAdminController,
);
navigationMenuRouter.post(
  '/',
  protect,
  authorizeRoles('ADMIN'),
  createNavigationMenuController,
);
navigationMenuRouter.patch(
  '/reorder',
  protect,
  authorizeRoles('ADMIN'),
  reorderNavigationMenusController,
);
navigationMenuRouter.patch(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  updateNavigationMenuController,
);
navigationMenuRouter.delete(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  deleteNavigationMenuController,
);

export default navigationMenuRouter;
