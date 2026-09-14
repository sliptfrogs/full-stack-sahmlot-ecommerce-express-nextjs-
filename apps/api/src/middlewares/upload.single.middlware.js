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

// Upload only thumbnail file
export const uploadProductThumbnail = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
}).single('thumbnail');

// Middleware: map local files to absolute URLs (kept name for compatibility)
export const uploadThumbnailToCloudinary = async (req, res, next) => {
  try {
    console.log('=== UPLOAD MIDDLEWARE DEBUG ===');
    console.log('req.file:', req.file);

    // No file uploaded
    if (!req.file) {
      console.log('No thumbnail found');
      return next();
    }

    const baseUrl = process.env.BACKEND_URL || 'http://localhost:3001';
    const fileUrl = `${baseUrl}/uploads/${req.file.filename}`;

    req.cloudinaryUrls = {
      thumbnail: [fileUrl],
    };

    next();
  } catch (err) {
    console.error('Local upload processing failed:', err);

    res.status(500).json({
      error: 'Upload failed',
      details: err.message,
    });
  }
};
