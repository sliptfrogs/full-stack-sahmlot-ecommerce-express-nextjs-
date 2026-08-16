import {
  createCollectionService,
  getCollectionsService,
  updateCollectionService,
  destroyCollectionService,
} from '../services/collection.service.js';
import {
  sendErrorResponse,
  sendSuccessResponse,
} from '../utils/ApiResponse.util.js';

export const getCollectionsController = async (req, res) => {
  try {
    const collections = await getCollectionsService();
    sendSuccessResponse(res, collections, 'OK');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

export const createCollection = async (req, res) => {
  try {
    const create = await createCollectionService(req.body);
    sendSuccessResponse(res, create, 'Created');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

export const updateCollectionController = async (req, res) => {
  try {
    const updateData = {
      ...(req.body.collection_name && { name: req.body.collection_name }),
      ...(req.body.name && { name: req.body.name }),
      ...(req.body.collection_slug && { slug: req.body.collection_slug }),
      ...(req.body.slug && { slug: req.body.slug }),
      ...(req.body.image_url && { image_url: req.body.image_url }),
    };
    const collection = await updateCollectionService(req.params.id, updateData);
    sendSuccessResponse(res, collection, 'UPDATED');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};

export const destroyCollectionController = async (req, res) => {
  try {
    await destroyCollectionService(req.params.id);
    sendSuccessResponse(res, [], 'DELETED');
  } catch (error) {
    sendErrorResponse(res, error.message, error.statusCode, error);
  }
};
