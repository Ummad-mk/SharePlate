import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { uploadLimiter } from '../middleware/rateLimit.js';
import { uploadImageBuffer, uploadMediaBuffer } from '../config/cloudinary.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const ALLOWED_MEDIA_TYPES = new Set([...ALLOWED_IMAGE_TYPES, ...ALLOWED_VIDEO_TYPES]);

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

function matchesVideoMagicBytes(buffer) {
  if (!buffer || buffer.length < 12) return false;
  // MP4 / MOV: 'ftyp' at byte offset 4
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') return true;
  // WebM / Matroska: 1A 45 DF A3
  if (
    buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3
  ) return true;
  return false;
}

const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      return cb(new AppError('Only JPEG, PNG, or WebP images up to 5 MB are allowed', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  }
});

const uploadMedia = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MEDIA_TYPES.has(file.mimetype)) {
      return cb(new AppError('Only JPEG, PNG, WebP images or MP4/WebM/MOV videos are allowed', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  }
});

router.post('/', requireAuth, uploadLimiter, uploadImage.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('No image file uploaded', 400, 'MISSING_FILE');
    }
    if (!matchesImageMagicBytes(req.file.buffer)) {
      throw new AppError('Uploaded file content is not a valid JPEG, PNG, or WebP image', 400, 'INVALID_FILE_CONTENT');
    }
    const url = await uploadImageBuffer(req.file.buffer, 'shareplate-donations', req.file.mimetype);
    res.status(201).json({ url, mediaType: 'image' });
  } catch (err) {
    next(err);
  }
});

router.post('/media', requireAuth, uploadLimiter, uploadMedia.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('No media file uploaded', 400, 'MISSING_FILE');
    }
    const isVideo = ALLOWED_VIDEO_TYPES.has(req.file.mimetype);
    if (isVideo) {
      if (!matchesVideoMagicBytes(req.file.buffer)) {
        throw new AppError('Uploaded file content is not a valid MP4, WebM, or MOV video', 400, 'INVALID_FILE_CONTENT');
      }
    } else {
      if (req.file.size > 5 * 1024 * 1024) {
        throw new AppError('Images must be 5 MB or smaller', 400, 'FILE_TOO_LARGE');
      }
      if (!matchesImageMagicBytes(req.file.buffer)) {
        throw new AppError('Uploaded file content is not a valid JPEG, PNG, or WebP image', 400, 'INVALID_FILE_CONTENT');
      }
    }
    const url = await uploadMediaBuffer(req.file.buffer, 'shareplate-donations', req.file.mimetype);
    res.status(201).json({ url, mediaType: isVideo ? 'video' : 'image' });
  } catch (err) {
    next(err);
  }
});

export default router;
