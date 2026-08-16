import multer from 'multer';
import { Readable } from 'stream';
import cloudinary from '../config/cloudinary.js';

// Multer memory storage
const storage = multer.memoryStorage();

// Upload only thumbnail file
export const uploadProductThumbnail = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
}).single('thumbnail');

// Helper: upload buffer to Cloudinary
const uploadBufferToCloudinary = (buffer, folder = 'sneaker-api') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (result) resolve(result);
        else reject(error);
      },
    );

    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);
    readable.pipe(stream);
  });
};

// Middleware: upload thumbnail to Cloudinary
export const uploadThumbnailToCloudinary = async (req, res, next) => {
  try {
    console.log('=== UPLOAD MIDDLEWARE DEBUG ===');
    console.log('req.file:', req.file);

    // No file uploaded
    if (!req.file) {
      console.log('No thumbnail found');
      return next();
    }

    const result = await uploadBufferToCloudinary(req.file.buffer);

    req.cloudinaryUrls = {
      thumbnail: [result.secure_url],
    };

    next();
  } catch (err) {
    console.error('Cloudinary upload failed:', err);

    res.status(500).json({
      error: 'Upload failed',
      details: err.message,
    });
  }
};
