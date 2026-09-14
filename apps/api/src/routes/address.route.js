import { Router } from 'express';
import {
  getAddressController,
  createAddressController,
  updateAddressController,
  deleteAddressController,
} from '../controllers/address.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { body } from 'express-validator';
import { handleValidationError } from '../middlewares/handleValidationError.middleware.js';

const addressRouter = Router();

const addressValidation = [
  body('address_one')
    .notEmpty()
    .withMessage('address_one is required')
    .isString(),
  body('address_two').optional().isString(),
  body('city').notEmpty().withMessage('City is required').isString(),
  body('state').optional().isString(),
  body('zip_code').optional().isString(),
  body('country').optional().isString(),
];

const addressUpdateValidation = [
  body('address_one').optional().isString(),
  body('address_two').optional().isString(),
  body('city').optional().isString(),
  body('state').optional().isString(),
  body('zip_code').optional().isString(),
  body('country').optional().isString(),
];

/**
 * GET /v1/api/address
 * Get the logged-in user's saved address.
 */
addressRouter.get('/', protect, getAddressController);

/**
 * POST /v1/api/address
 * Create a new address for the logged-in user.
 * Body: { address_one, address_two?, city, state?, zip_code?, country? }
 */
addressRouter.post(
  '/',
  protect,
  addressValidation,
  handleValidationError,
  createAddressController,
);

/**
 * PATCH /v1/api/address
 * Update (or upsert) the logged-in user's address.
 */
addressRouter.patch(
  '/',
  protect,
  addressUpdateValidation,
  handleValidationError,
  updateAddressController,
);

/**
 * DELETE /v1/api/address
 * Delete the logged-in user's address.
 */
addressRouter.delete('/', protect, deleteAddressController);

export default addressRouter;
