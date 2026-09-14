import bcrypt from 'bcrypt';
import { sequelize } from '../config/SequelizeORM.js';
import { User, UserProfile } from '../models/index.js';
import { ApiError } from '../utils/ApiError.util.js';

export const getAllUsers = async () => {
  const users = await User.findAll({
    attributes: { exclude: ['password_hash'] },
    include: [
      {
        model: UserProfile,
        as: 'profile',
        required: false,
      },
    ],
  });

  if (users.length === 0) {
    throw new ApiError('No users found', 404);
  }
  return users;
};

export const createUserService = async (userData) => {
  const user = await User.create(userData);
  if (!user) {
    throw new ApiError('User creation failed', 500);
  }
  return user;
};

export const findUserById = async (id) => {
  try {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password_hash'] },
      include: [
        {
          model: UserProfile,
          as: 'profile',
          required: false,
        },
      ],
    });

    if (!user) {
      throw new ApiError('User not found', 404);
    }

    return user;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

/**
 * Get the current user's profile (me)
 */
export const getMeService = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password_hash'] },
    include: [
      {
        model: UserProfile,
        as: 'profile',
        required: false,
      },
    ],
  });

  if (!user) throw new ApiError('User not found', 404);
  return user;
};

/**
 * Update the current user's profile (first name, last name, phone, avatar)
 */
export const updateUserProfileService = async (
  userId,
  data,
  cloudinaryUrls,
) => {
  const t = await sequelize.transaction();

  try {
    let profile = await UserProfile.findOne({
      where: { user_id: userId },
      transaction: t,
    });

    const firstNameClean = data.first_name ? data.first_name.trim() : '';
    const lastNameClean = data.last_name ? data.last_name.trim() : '';
    const phoneClean =
      data.phone_number !== undefined
        ? data.phone_number
          ? data.phone_number.trim()
          : ''
        : undefined;
    const avatarUrl = cloudinaryUrls?.avatar?.[0] || data.avatar_url;

    if (!profile) {
      profile = await UserProfile.create(
        {
          user_id: userId,
          first_name: firstNameClean || 'User',
          last_name: lastNameClean || '',
          phone_number: phoneClean || null,
          avatar_url: avatarUrl || null,
        },
        { transaction: t },
      );
    } else {
      const updatedFields = {};

      if (firstNameClean) {
        updatedFields.first_name = firstNameClean;
      }
      if (lastNameClean) {
        updatedFields.last_name = lastNameClean;
      }
      if (phoneClean !== undefined) {
        updatedFields.phone_number = phoneClean;
      }
      if (avatarUrl) {
        updatedFields.avatar_url = avatarUrl;
      }

      if (Object.keys(updatedFields).length > 0) {
        await profile.update(updatedFields, { transaction: t });
      }
    }

    await t.commit();
    return profile;
  } catch (error) {
    await t.rollback();
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

/**
 * Change password — verifies old password before hashing and saving the new one
 */
export const changePasswordService = async (
  userId,
  oldPassword,
  newPassword,
) => {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'password_hash'],
  });

  if (!user) throw new ApiError('User not found', 404);

  const isMatch = await bcrypt.compare(oldPassword, user.password_hash);

  if (!isMatch) throw new ApiError('Current password is incorrect', 401);

  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
  const newHash = await bcrypt.hash(newPassword, saltRounds);

  await user.update({ password_hash: newHash });

  return { message: 'Password changed successfully' };
};

export const createFakeBankAccountService = async (userId, bankData) => {
  const t = await sequelize.transaction();
  try {
    await findUserById(userId);
    await t.commit();
    return;
  } catch (error) {
    await t.rollback();
    throw new ApiError(error.message, error.statusCode || 500);
  }
};
