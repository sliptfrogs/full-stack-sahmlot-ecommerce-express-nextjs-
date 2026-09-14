import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure uploads directory exists
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// Define fields for product upload
const productFields = [
  { name: 'thumbnail', maxCount: 1 },
  { name: 'barcode_url', maxCount: 1 },
  { name: 'qr_code_url', maxCount: 1 },
  { name: 'product_images', maxCount: 5 },
];

// Multer middleware for multiple fields
export const uploadProductFields = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
}).fields(productFields);

// Middleware: map local files to absolute URLs (kept name for compatibility)
export const uploadAllToCloudinary = async (req, res, next) => {
  try {
    console.log('=== UPLOAD MIDDLEWARE DEBUG ===');
    console.log('req.files:', req.files);
    console.log('req.file:', req.file);

    if (!req.files || Object.keys(req.files).length === 0) {
      console.log('No files found in request');
      return next();
    }

    req.cloudinaryUrls = {};
    const baseUrl = process.env.BACKEND_URL || 'http://localhost:3001';

    for (const [fieldName, files] of Object.entries(req.files)) {
      req.cloudinaryUrls[fieldName] = [];

      for (const file of files) {
        const fileUrl = `${baseUrl}/uploads/${file.filename}`;
        req.cloudinaryUrls[fieldName].push(fileUrl);
      }
    }

    next();
  } catch (err) {
    console.error('Local upload processing failed:', err);
    res.status(500).json({ error: 'Upload failed', details: err.message });
  }
};

// Combined middleware array for routes
export const uploadProductImages = [uploadProductFields, uploadAllToCloudinary];
