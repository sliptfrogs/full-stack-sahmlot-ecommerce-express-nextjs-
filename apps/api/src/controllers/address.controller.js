import {
  getAddressService,
  createAddressService,
  updateAddressService,
  deleteAddressService,
} from '../services/address.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

export const getAddressController = async (req, res) => {
  try {
    const address = await getAddressService(req.user.id);
    sendSuccessResponse(res, address, 'Address fetched successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const createAddressController = async (req, res) => {
  try {
    const address = await createAddressService(req.user.id, req.body);
    sendSuccessResponse(res, address, 'Address created successfully', 201);
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const updateAddressController = async (req, res) => {
  try {
    const address = await updateAddressService(req.user.id, req.body);
    sendSuccessResponse(res, address, 'Address updated successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const deleteAddressController = async (req, res) => {
  try {
    await deleteAddressService(req.user.id);
    sendSuccessResponse(res, null, 'Address deleted successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};
