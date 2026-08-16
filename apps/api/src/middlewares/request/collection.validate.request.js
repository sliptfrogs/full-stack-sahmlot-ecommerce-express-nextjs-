import { body } from 'express-validator';

export const collectionValidateRequest = [
  body('collection_name').notEmpty().withMessage('Collection Name is missing'),
  body('collection_slug').notEmpty().withMessage('Collection Slug is missing'),
];
