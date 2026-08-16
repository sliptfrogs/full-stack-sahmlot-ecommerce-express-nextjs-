import {
  Brand,
  Category,
  Favorite,
  Product,
  ProductImage,
  ProductVariant,
  User,
  UserProfile,
} from '../models/index.js';

import { ApiError } from '../utils/ApiError.util.js';

// ===============================
// Add Favorite
// ===============================
export const addFavoriteService = async (user_id, product_id) => {
  const [favorite, created] = await Favorite.findOrCreate({
    where: {
      user_id,
      product_id,
    },
  });

  if (!created) {
    throw new ApiError('Product already in favorites', 400);
  }

  return favorite;
};

// ===============================
// Remove Favorite
// ===============================
export const removeFavoriteService = async (pro_id, user_id) => {
  const favorite = await Favorite.findOne({
    where: {
      product_id: pro_id,
      user_id,
    },
  });

  if (!favorite) {
    throw new ApiError('Favorite not found', 404);
  }

  await favorite.destroy();

  return true;
};

// ===============================
// Get My Favorites
// ===============================
export const getMyFavoritesService = async (user_id) => {
  const userWithFavorites = await User.findByPk(
    user_id,

    {
      attributes: ['id', 'email', 'role'],

      include: [
        // User Profile
        {
          model: UserProfile,

          as: 'profile',

          attributes: ['first_name', 'last_name', 'avatar_url'],
        },

        // Favorite Products
        {
          model: Product,

          as: 'favoriteProducts',

          through: {
            attributes: ['created_at'],
          },

          include: [
            // Product Images
            {
              model: ProductImage,

              as: 'images',

              attributes: ['id', 'image_url'],
            },

            // Product Variants
            {
              model: ProductVariant,

              as: 'variants',

              attributes: [
                'id',

                'sku',

                'color',

                'color_hex',

                'size',

                'price_cents',

                'stock_quantity',

                'image_url',
              ],
            },

            // Category
            {
              model: Category,

              as: 'category',

              attributes: ['id', 'name'],
            },

            // Brand
            {
              model: Brand,

              as: 'brand',

              attributes: ['id', 'brand'],
            },

            // Product creator
            {
              model: User,

              as: 'create_by_admin',

              attributes: ['id', 'email'],

              include: [
                {
                  model: UserProfile,

                  as: 'profile',

                  attributes: {
                    exclude: ['user_id'],
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  );

  if (!userWithFavorites) {
    throw new ApiError('Favorites not found', 404);
  }

  return userWithFavorites;
};
