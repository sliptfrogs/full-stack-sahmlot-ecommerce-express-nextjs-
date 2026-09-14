import { User } from '../models/index.js';
import {
  createFakeBankAccountService,
  createUserService,
  getAllUsers,
  getMeService,
  updateUserProfileService,
  changePasswordService,
} from '../services/user.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

export const getUsers = async (req, res) => {
  try {
    const users = await getAllUsers();
    sendSuccessResponse(res, users, 'Users fetched successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const createUser = async (req, res) => {
  try {
    await createUserService(req.body);
    sendSuccessResponse(res, {}, 'User created successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

/**
 * GET /v1/api/user/me
 * Get the current user's profile.
 */
export const getMeController = async (req, res) => {
  try {
    const user = await getMeService(req.user.id);
    sendSuccessResponse(res, user, 'Profile fetched successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

/**
 * PATCH /v1/api/user/profile
 * Update the current user's profile.
 * Body: { first_name, last_name, phone_number, avatar_url }
 */
export const updateProfileController = async (req, res) => {
  try {
    const profile = await updateUserProfileService(
      req.user.id,
      req.body,
      req.cloudinaryUrls || {},
    );
    sendSuccessResponse(res, profile, 'Profile updated successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

/**
 * PATCH /v1/api/user/change-password
 * Change the current user's password.
 * Body: { old_password, new_password }
 */
export const changePasswordController = async (req, res) => {
  try {
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return sendErrorResponse(
        res,
        'old_password and new_password are required',
        400,
      );
    }

    if (new_password.length < 8) {
      return sendErrorResponse(
        res,
        'New password must be at least 8 characters',
        400,
      );
    }

    const result = await changePasswordService(
      req.user.id,
      old_password,
      new_password,
    );
    sendSuccessResponse(res, result, 'Password changed successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};

export const createFakeBankAccountController = async (req, res) => {
  try {
    await createFakeBankAccountService(req.body.user_id, req.body);
    sendSuccessResponse(res, {}, 'Fake bank account created successfully');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500, error);
  }
};
