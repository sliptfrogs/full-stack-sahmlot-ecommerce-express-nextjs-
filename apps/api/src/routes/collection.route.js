import { Router } from 'express';
import {
  createCollection,
  getCollectionsController,
  updateCollectionController,
  destroyCollectionController,
} from '../controllers/collection.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { handleValidationError } from '../middlewares/handleValidationError.middleware.js';
import { collectionValidateRequest } from '../middlewares/request/collection.validate.request.js';

const colRouter = Router();

colRouter.get('/', getCollectionsController);

colRouter.post(
  '/',
  protect,
  authorizeRoles('ADMIN'),
  collectionValidateRequest,
  handleValidationError,
  createCollection,
);

colRouter.patch(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  updateCollectionController,
);

colRouter.delete(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  destroyCollectionController,
);

export default colRouter;
