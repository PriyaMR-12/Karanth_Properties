import path from 'path';
import multer from 'multer';
import { ApiError } from '../utils/apiError';

const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);

function fileFilter(_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if (!allowed.has(file.mimetype)) {
    cb(new ApiError(400, 'Only JPEG, PNG, and WebP images are allowed'));
    return;
  }
  cb(null, true);
}

export const propertyImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter,
});

export const profileImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter,
});

export const uploadDir = path.resolve(process.cwd(), 'uploads');
