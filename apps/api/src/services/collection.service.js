import { Collection } from '../models/index.js';
import { ApiError } from '../utils/ApiError.util.js';

export const getCollectionsService = async () => {
  try {
    const collections = await Collection.findAll({
      order: [['id', 'DESC']],
    });
    return collections;
  } catch (error) {
    throw new ApiError(error.message, 500);
  }
};

export const createCollectionService = async (req) => {
  try {
    const name = req.collection_name || req.name;
    const slug =
      req.collection_slug ||
      req.slug ||
      name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const image_url = req.image_url || null;

    const [collection, created] = await Collection.findOrCreate({
      where: { name },
      defaults: {
        name,
        slug,
        image_url,
      },
    });

    if (!created) {
      throw new ApiError('Collection Already Exists', 409);
    }

    return collection;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

export const updateCollectionService = async (id, updateData) => {
  try {
    const collection = await Collection.findByPk(id);
    if (!collection) {
      throw new ApiError('Collection not found', 444);
    }
    await collection.update(updateData);
    return collection;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};

export const destroyCollectionService = async (id) => {
  try {
    const collection = await Collection.findByPk(id);
    if (!collection) {
      throw new ApiError('Collection not found', 444);
    }
    await collection.destroy();
    return true;
  } catch (error) {
    throw new ApiError(error.message, error.statusCode || 500);
  }
};
