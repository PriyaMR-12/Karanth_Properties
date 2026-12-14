import { Router } from 'express';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary';
import { prisma } from '../config/prisma';
import { authenticate, requireRole } from '../middleware/auth';
import { propertyImageUpload, profileImageUpload } from '../middleware/upload';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';

const router = Router();
router.use(authenticate);

async function uploadBuffer(file: Express.Multer.File, folder: string) {
  if (!isCloudinaryConfigured) throw new ApiError(503, 'Cloudinary is not configured');
  return new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    cloudinary.uploader.upload_stream({ folder, resource_type: 'image', transformation: [{ width: 1600, height: 1200, crop: 'limit', quality: 'auto' }] }, (error, result) => {
      if (error || !result) reject(error ?? new ApiError(500, 'Image upload failed')); else resolve(result as { secure_url: string; public_id: string });
    }).end(file.buffer);
  });
}

router.post('/property-images', requireRole('SELLER'), propertyImageUpload.array('images', 8), asyncHandler(async (req, res) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files?.length) throw new ApiError(400, 'Select at least one image');
  const uploads = await Promise.all(files.map((file) => uploadBuffer(file, `karanth-properties/properties/${req.user!.id}`)));
  res.status(201).json({ success: true, data: uploads.map((item, index) => ({ imageUrl: item.secure_url, publicId: item.public_id, isPrimary: index === 0 })) });
}));

router.post('/profile-image', profileImageUpload.single('image'), asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Select an image');
  const uploaded = await uploadBuffer(req.file, `karanth-properties/profiles/${req.user!.id}`);
  const user = await prisma.user.update({ where: { id: req.user!.id }, data: { profileImage: uploaded.secure_url } });
  res.json({ success: true, data: { profileImage: user.profileImage } });
}));

router.delete('/property-images/:id', requireRole('SELLER'), asyncHandler(async (req, res) => {
  const image = await prisma.propertyImage.findUnique({ where: { id: req.params.id }, include: { property: true } });
  if (!image || image.property.sellerId !== req.user!.id) throw new ApiError(404, 'Property image not found');
  if (isCloudinaryConfigured) await cloudinary.uploader.destroy(image.publicId).catch(() => undefined);
  await prisma.propertyImage.delete({ where: { id: image.id } });
  res.json({ success: true, message: 'Image removed successfully' });
}));

export default router;
