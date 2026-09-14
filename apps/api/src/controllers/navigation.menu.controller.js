import {
  getNavigationMenusService,
  getAllNavigationMenusAdminService,
  createNavigationMenuService,
  updateNavigationMenuService,
  deleteNavigationMenuService,
  reorderNavigationMenusService,
} from '../services/navigation.menu.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

export const getNavigationMenusController = async (req, res) => {
  try {
    const menus = await getNavigationMenusService();
    sendSuccessResponse(res, menus, 'Navigation menus fetched successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const getAllNavigationMenusAdminController = async (req, res) => {
  try {
    const menus = await getAllNavigationMenusAdminService();
    sendSuccessResponse(
      res,
      menus,
      'Admin navigation menus fetched successfully',
    );
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const createNavigationMenuController = async (req, res) => {
  try {
    const menu = await createNavigationMenuService(req.body);
    sendSuccessResponse(res, menu, 'Navigation menu created successfully', 201);
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const updateNavigationMenuController = async (req, res) => {
  try {
    const menu = await updateNavigationMenuService(req.params.id, req.body);
    sendSuccessResponse(res, menu, 'Navigation menu updated successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const deleteNavigationMenuController = async (req, res) => {
  try {
    const result = await deleteNavigationMenuService(req.params.id);
    sendSuccessResponse(res, result, 'Navigation menu deleted successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const reorderNavigationMenusController = async (req, res) => {
  try {
    const result = await reorderNavigationMenusService(req.body.items);
    sendSuccessResponse(res, result, 'Navigation menus reordered successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};
