import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { uploadLimiter } from '../middleware/rateLimit.js';
import { uploadImageBuffer } from '../config/cloudinary.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new AppError('Only image files up to 5 MB are allowed', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  }
});

router.post('/', requireAuth, uploadLimiter, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('No image file uploaded', 400, 'MISSING_FILE');
    }
    const url = await uploadImageBuffer(req.file.buffer, 'shareplate-donations');
    res.status(201).json({ url });
  } catch (err) {
    next(err);
  }
});

export default router;
