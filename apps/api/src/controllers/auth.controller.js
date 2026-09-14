import { User } from '../models/user.model.js';
import { UserProfile } from '../models/user.profile.model.js';
import {
  authLoginService,
  authRegisterService,
  authAdminLoginService,
} from '../services/auth.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';
import {
  generateAccessToken,
  generateTokens,
  verifyAccessToken,
  verifyRefreshToken,
} from '../utils/jwt.js';

export const authRegisterController = async (req, res) => {
  try {
    await authRegisterService(req.body);
    sendSuccessResponse(res, [], 'User created', 201);
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500);
  }
};
export const authLoginController = async (req, res) => {
  try {
    const user = await authLoginService(req.body);

    sendSuccessResponse(res, user, 'Logged', 200);
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500, error);
  }
};
export const authAdminLoginController = async (req, res) => {
  try {
    const user = await authAdminLoginService(req.body);

    sendSuccessResponse(res, user, 'Admin Logged in successfully', 200);
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500, error);
  }
};
export const refreshTokenController = async (req, res) => {
  try {
    const refreshToken = req.refreshToken;

    if (!refreshToken) {
      return sendErrorResponse(res, 'No refresh token provided', 401);
    }

    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return sendErrorResponse(res, 'Invalid or expired refresh token', 401);
    }

    const tokens = generateTokens({
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    });

    const user = await User.findByPk(decoded.id, {
      include: [
        {
          model: UserProfile,
          as: 'profile',
          attributes: ['first_name', 'last_name'],
        },
      ],
    });

    sendSuccessResponse(
      res,
      { user, tokens },
      'Token refreshed successfully',
      200,
    );
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode || 500, error);
  }
};
