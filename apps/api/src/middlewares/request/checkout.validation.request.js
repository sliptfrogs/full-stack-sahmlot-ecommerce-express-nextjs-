import { body } from 'express-validator';

export const checkoutValidation = [
  // Items
  body('items')
    .isArray({ min: 1 })
    .withMessage('Items must be a non-empty array'),
  body('items.*.product_id')
    .isInt({ min: 1 })
    .withMessage('Each item must have a valid product_id'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Each item must have a valid quantity (min 1)'),

  // Payment
  body('payment_method')
    .notEmpty()
    .withMessage('Payment method is required')
    .isIn(['CREDIT_CARD', 'STRIPE', 'CASH'])
    .withMessage('Payment method must be CREDIT_CARD, STRIPE, or CASH'),

  // Contact
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Email must be a valid email address'),
  body('phone')
    .notEmpty()
    .withMessage('Phone number is required')
    .isString()
    .withMessage('Phone must be a string'),

  // Shipping
  body('shipping_first_name')
    .notEmpty()
    .withMessage('Shipping first name is required')
    .isString()
    .isLength({ max: 100 }),
  body('shipping_last_name')
    .notEmpty()
    .withMessage('Shipping last name is required')
    .isString()
    .isLength({ max: 100 }),
  body('shipping_address')
    .notEmpty()
    .withMessage('Shipping address is required')
    .isString()
    .isLength({ max: 255 }),
  body('shipping_city')
    .notEmpty()
    .withMessage('Shipping city is required')
    .isString()
    .isLength({ max: 100 }),
  body('shipping_state').optional().isString().isLength({ max: 100 }),
  body('shipping_zip_code').optional().isString().isLength({ max: 20 }),
  body('shipping_country')
    .optional()
    .isString()
    .custom((val) => {
      if (val && !['KH', 'Cambodia'].includes(val)) {
        throw new Error('Shipping is only available to Cambodia (KH)');
      }
      return true;
    }),

  // Optional coupon
  body('coupon_code').optional().isString(),

  // Optional notes
  body('notes').optional().isString().isLength({ max: 500 }),
];
