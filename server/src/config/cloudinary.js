import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

const isConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret
  });
}

const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

export async function uploadImageBuffer(buffer, folder = 'shareplate', mimeType = 'image/jpeg') {
  return uploadMediaBuffer(buffer, folder, mimeType);
}

export async function uploadMediaBuffer(buffer, folder = 'shareplate', mimeType = 'image/jpeg') {
  const isVideo = VIDEO_MIMES.has(mimeType);
  if (!isConfigured) {
    // Fallback to base64 data URL in local dev when Cloudinary keys are absent
    const safeMime = isVideo
      ? mimeType
      : IMAGE_MIMES.has(mimeType)
        ? mimeType
        : 'image/jpeg';
    return `data:${safeMime};base64,${buffer.toString('base64')}`;
  }

  return new Promise((resolve, reject) => {
    const options = isVideo
      ? { folder, resource_type: 'video', allowed_formats: ['mp4', 'webm', 'mov'] }
      : { folder, resource_type: 'image', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'] };
    const stream = cloudinary.uploader.upload_stream(options, (err, result) => {
      if (err) return reject(err);
      resolve(result.secure_url);
    });
    stream.end(buffer);
  });
}
