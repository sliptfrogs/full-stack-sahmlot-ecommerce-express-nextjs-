import { sequelize } from '../config/SequelizeORM.js';
import { CartItems } from '../models/cart.items.model.js';
import {
  Brand,
  Cart,
  Category,
  Product,
  ProductVariant,
  Reviews,
  User,
  UserProfile,
} from '../models/index.js';
import { ApiError } from '../utils/ApiError.util.js';

export const AddCart = async (userId, reqBody) => {
  const t = await sequelize.transaction();

  try {
    if (!userId) {
      throw new ApiError('User ID is required to add to cart', 400);
    }

    const productId = Number(reqBody.product_id);
    const quantity = Number(reqBody.quantity);

    if (!productId) {
      throw new ApiError('Product ID is required', 400);
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new ApiError('Quantity must be a positive integer', 400);
    }

    const variantId = reqBody.variant_id ? Number(reqBody.variant_id) : null;

    const product = await Product.findByPk(productId, {
      include: [
        {
          model: ProductVariant,
          as: 'variants',
          required: false,
        },
      ],
      transaction: t,
    });

    if (!product) {
      throw new ApiError('Product not found', 404);
    }

    let variant = null;
    if (variantId) {
      variant = product.variants?.find((v) => v.id === variantId);
      if (!variant) {
        throw new ApiError('Variant not found for this product', 404);
      }
    } else {
      variant = product.variants?.find((item) => item.is_default === true) ?? product.variants?.[0];
    }

    const unitPrice = variant && Number(variant.price_cents) > 0
      ? Number(variant.price_cents)
      : product.price_cents
        ? Number(product.price_cents)
        : Math.round(Number(product.price || 0) * 100);

    if (!Number.isFinite(unitPrice)) {
      throw new ApiError('Product price is invalid', 400);
    }

    const resolvedVariantId = variant ? variant.id : null;

    const [cart] = await Cart.findOrCreate({
      where: {
        user_id: userId,
        status: 'ACTIVE',
      },
      defaults: {
        user_id: userId,
        status: 'ACTIVE',
      },
      transaction: t,
    });

    const [cartItem, created] = await CartItems.findOrCreate({
      where: {
        cart_id: cart.id,
        product_id: product.id,
        variant_id: resolvedVariantId, // Store specific variant!
      },
      defaults: {
        cart_id: cart.id,
        product_id: product.id,
        variant_id: resolvedVariantId,
        quantity,
        price_at_time: unitPrice * quantity,
      },
      transaction: t,
    });

    if (!created) {
      cartItem.quantity = Number(cartItem.quantity) + quantity;
      cartItem.price_at_time = unitPrice * cartItem.quantity;

      await cartItem.save({
        transaction: t,
      });
    }

    await t.commit();

    return cartItem;
  } catch (error) {
    await t.rollback();

    throw new ApiError(
      error.message || 'Failed to add item to cart',
      error.statusCode || 500,
    );
  }
};
export const GetCartItems = async (userId) => {
  try {
    const carts = await Cart.findAll({
      where: {
        user_id: userId,
        status: 'ACTIVE',
      },

      include: [
        {
          model: Product,
          as: 'productsInCart',

          through: {
            attributes: ['quantity', 'price_at_time', 'variant_id'],
          },

          include: [
            {
              model: ProductVariant,
              as: 'variants',
              required: false,
            },
            {
              model: Category,
              as: 'category',
              attributes: ['id', 'name'],
              required: false,
            },
            {
              model: Brand,
              as: 'brand',
              attributes: ['id', 'name'],
              required: false,
            },
            {
              model: Reviews,
              as: 'reviews',
              attributes: ['rating', 'comment'],
              required: false,

              include: [
                {
                  model: User,
                  as: 'user',
                  attributes: ['id', 'email'],
                  required: false,

                  include: [
                    {
                      model: UserProfile,
                      as: 'profile',
                      attributes: ['first_name', 'last_name'],
                      required: false,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],

      order: [['created_at', 'DESC']],
      distinct: true,
    });

    return carts;
  } catch (error) {
    throw new ApiError(
      error.message || 'Failed to fetch cart items',
      error.statusCode || 500,
    );
  }
};
export const ClearCartByIdService = async (product_id, user_id) => {
  try {
    const cart = await Cart.findOne({
      where: { user_id: user_id },
    });

    if (!cart) {
      throw new ApiError(`Cannot find your cart`, 404);
    }

    const product = await Product.findByPk(product_id);

    if (!product) {
      throw new ApiError(
        `Product with ID ${product_id} not found in your cart!`,
        404,
      );
    }

    await CartItems.destroy({
      where: {
        cart_id: cart.id,
        product_id: product_id,
      },
    });

    return;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};
export const ClearAllCartsByUserIdService = async (userId) => {
  try {
    const cart = await Cart.findOne({
      where: { user_id: userId, status: 'ACTIVE' },
    });

    if (!cart) {
      throw new ApiError('Active cart not found for the user', 404);
    }

    await CartItems.destroy({
      where: { cart_id: cart.id },
    });

    return;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};
export const updateQuantityCartByIdService = async (
  productId,
  userId,
  quantity,
) => {
  const t = await sequelize.transaction();

  try {
    const findUserCart = await Cart.findOne({
      where: {
        user_id: userId,
      },
      transaction: t,
    });

    if (!findUserCart) {
      throw new ApiError('User cart is empty', 404);
    }

    const findCartItems = await CartItems.findOne({
      where: {
        cart_id: findUserCart.id,
        product_id: productId,
      },
      transaction: t,
    });

    if (!findCartItems) {
      throw new ApiError('Cart not found', 404);
    }

    const checkValidQuantity = findCartItems.quantity + quantity;

    if (checkValidQuantity < 0) {
      throw new ApiError('Cart quantity cannot be below 0', 400);
    }

    // If quantity becomes 0 → delete item
    if (checkValidQuantity === 0) {
      await findCartItems.destroy({ transaction: t });
      await t.commit();
      return;
    }

    // ⚠️ FIX: price should NOT multiply existing price again
    // You should use unit price instead (recommended)
    const unitPrice = findCartItems.price_at_time / findCartItems.quantity;

    await findCartItems.update(
      {
        quantity: checkValidQuantity,
        price_at_time: unitPrice * checkValidQuantity,
      },
      {
        transaction: t,
      },
    );

    await t.commit();
  } catch (error) {
    await t.rollback();

    throw new ApiError(error.message, error.statusCode || 500);
  }
};
