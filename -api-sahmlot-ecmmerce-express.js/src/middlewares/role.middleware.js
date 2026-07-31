import { sendErrorResponse } from '../utils/ApiResponse.util.js';

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    const user = req.user;

    if (!user) {
      return sendErrorResponse(res, 'Unauthorized', 401);
    }

    if (!allowedRoles.includes(user.role)) {
      return sendErrorResponse(res, 'Forbidden: insufficient role', 403);
    }

    return next();
  };
};
