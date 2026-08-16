import { Router } from 'express';
import {
  createFakeBankAccountController,
  createUser,
  getUsers,
  getMeController,
  updateProfileController,
  changePasswordController,
} from '../controllers/user.controller.js';
import { validateUserRequest } from '../middlewares/request/validate.user.resquest.js';
import { handleValidationError } from '../middlewares/handleValidationError.middleware.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { CreateFakeBankRequestValidation } from '../middlewares/request/user.create.fake.bank.account.validation.request.js';

const userRouter = Router();

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

/**
 * POST /v1/api/user
 * Register a new user (public).
 */
userRouter.post('/', validateUserRequest, handleValidationError, createUser);

/*
|--------------------------------------------------------------------------
| Authenticated User Routes
|--------------------------------------------------------------------------
*/

/**
 * GET /v1/api/user/me
 * Get the currently logged-in user's profile.
 */
userRouter.get('/me', protect, getMeController);

/**
 * PATCH /v1/api/user/profile
 * Update logged-in user's profile (first_name, last_name, phone_number, avatar_url).
 */
userRouter.patch('/profile', protect, updateProfileController);

/**
 * PATCH /v1/api/user/change-password
 * Change the logged-in user's password.
 * Body: { old_password, new_password }
 */
userRouter.patch('/change-password', protect, changePasswordController);

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
*/

/**
 * GET /v1/api/user
 * Admin: Get all users.
 */
userRouter.get('/', protect, authorizeRoles('ADMIN'), getUsers);

/**
 * POST /v1/api/user/fake-bank-account
 * Admin: Create a fake bank account (legacy feature).
 */
userRouter.post(
  '/fake-bank-account',
  protect,
  authorizeRoles('ADMIN'),
  CreateFakeBankRequestValidation,
  handleValidationError,
  createFakeBankAccountController,
);

export default userRouter;
