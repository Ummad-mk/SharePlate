import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { uploadLimiter } from '../middleware/rateLimit.js';
import { uploadImageBuffer } from '../config/cloudinary.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function matchesImageMagicBytes(buffer) {
  if (!buffer || buffer.length < 12) return false;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
    buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
  ) return true;
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) return true;
  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new AppError('Only JPEG, PNG, or WebP images up to 5 MB are allowed', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  }
});

router.post('/', requireAuth, uploadLimiter, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('No image file uploaded', 400, 'MISSING_FILE');
    }
    if (!matchesImageMagicBytes(req.file.buffer)) {
      throw new AppError('Uploaded file content is not a valid JPEG, PNG, or WebP image', 400, 'INVALID_FILE_CONTENT');
    }
    const url = await uploadImageBuffer(req.file.buffer, 'shareplate-donations', req.file.mimetype);
    res.status(201).json({ url });
  } catch (err) {
    next(err);
  }
});

export default router;
