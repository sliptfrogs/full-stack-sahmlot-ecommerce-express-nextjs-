import { Router } from 'express';
import {
  getAllCollabBrands,
  getCollabBrandById,
  createCollabBrand,
  updateCollabBrand,
  deleteCollabBrand,
} from '../controllers/collab.brand.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { CollabBrandRequestValidation } from '../middlewares/request/collab.brand.validation.js';
import { handleValidationError } from '../middlewares/handleValidationError.middleware.js';

const collabBrandRouter = Router();

// Public / User read routes
collabBrandRouter.get('/', getAllCollabBrands);
collabBrandRouter.get('/:id', getCollabBrandById);

// Admin CRUD protected routes
collabBrandRouter.post(
  '/',
  protect,
  authorizeRoles('ADMIN'),
  CollabBrandRequestValidation,
  handleValidationError,
  createCollabBrand,
);

collabBrandRouter.put(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  CollabBrandRequestValidation,
  handleValidationError,
  updateCollabBrand,
);

collabBrandRouter.delete(
  '/:id',
  protect,
  authorizeRoles('ADMIN'),
  deleteCollabBrand,
);

export default collabBrandRouter;
