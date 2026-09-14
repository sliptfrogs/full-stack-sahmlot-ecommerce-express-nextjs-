import { Router } from 'express';
import { protect } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import {
  uploadProductThumbnail,
  uploadThumbnailToCloudinary,
} from '../middlewares/upload.single.middlware.js';

const uploadRoute = Router();

uploadRoute.post(
  '/',
  protect,
  authorizeRoles('ADMIN'),
  uploadProductThumbnail,
  uploadThumbnailToCloudinary,
  (req, res) => {
    if (!req.cloudinaryUrls?.thumbnail?.[0]) {
      return res.status(400).json({ success: false, message: 'Upload failed or no file provided.' });
    }
    return res.json({ success: true, data: { url: req.cloudinaryUrls.thumbnail[0] } });
  }
);

export default uploadRoute;
