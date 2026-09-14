import { UserAddress } from '../models/user.address.model.js';
import { ApiError } from '../utils/ApiError.util.js';

/**
 * Get the current user's saved address.
 */
export const getAddressService = async (userId) => {
  const address = await UserAddress.findOne({ where: { user_id: userId } });

  if (!address) {
    throw new ApiError('No address found. Please create one.', 404);
  }

  return address;
};

/**
 * Create a new address for the current user.
 * Only one address per user (hasOne relationship in DB).
 */
export const createAddressService = async (userId, data) => {
  const existing = await UserAddress.findOne({ where: { user_id: userId } });

  if (existing) {
    throw new ApiError(
      'You already have a saved address. Use PATCH to update it.',
      409,
    );
  }

  const address = await UserAddress.create({
    user_id: userId,
    address_one: data.address_one,
    address_two: data.address_two || null,
    city: data.city,
    state: data.state || null,
    zip_code: data.zip_code || null,
    country: data.country || null,
  });

  return address;
};

/**
 * Update the current user's address.
 * Upserts — creates if it doesn't exist, updates if it does.
 */
export const updateAddressService = async (userId, data) => {
  const [address, created] = await UserAddress.findOrCreate({
    where: { user_id: userId },
    defaults: {
      user_id: userId,
      address_one: data.address_one,
      address_two: data.address_two || null,
      city: data.city,
      state: data.state || null,
      zip_code: data.zip_code || null,
      country: data.country || null,
    },
  });

  if (!created) {
    await address.update({
      address_one:
        data.address_one !== undefined ? data.address_one : address.address_one,
      address_two:
        data.address_two !== undefined ? data.address_two : address.address_two,
      city: data.city !== undefined ? data.city : address.city,
      state: data.state !== undefined ? data.state : address.state,
      zip_code: data.zip_code !== undefined ? data.zip_code : address.zip_code,
      country: data.country !== undefined ? data.country : address.country,
    });
  }

  return address;
};

/**
 * Delete the current user's address.
 */
export const deleteAddressService = async (userId) => {
  const address = await UserAddress.findOne({ where: { user_id: userId } });

  if (!address) {
    throw new ApiError('No address found to delete', 404);
  }

  await address.destroy();
};
