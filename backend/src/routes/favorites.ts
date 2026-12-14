import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, requireRole } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';
import { serializeProperty } from '../utils/serializers';

const router = Router();
router.use(authenticate);

router.get('/', requireRole('BUYER'), asyncHandler(async (req, res) => {
  const favorites = await prisma.favorite.findMany({ where: { buyerId: req.user!.id }, include: { property: { include: { images: true, amenities: { include: { amenity: true } } } } }, orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: favorites.map((item) => serializeProperty(item.property, { isFavorited: true })) });
}));

router.post('/:propertyId', requireRole('BUYER'), asyncHandler(async (req, res) => {
  const property = await prisma.property.findFirst({ where: { id: req.params.propertyId, status: 'AVAILABLE' } });
  if (!property) throw new ApiError(404, 'Property not found');
  await prisma.favorite.upsert({ where: { buyerId_propertyId: { buyerId: req.user!.id, propertyId: property.id } }, create: { buyerId: req.user!.id, propertyId: property.id }, update: {} });
  res.status(201).json({ success: true, message: 'Added to favourites' });
}));

router.delete('/:propertyId', requireRole('BUYER'), asyncHandler(async (req, res) => {
  await prisma.favorite.deleteMany({ where: { buyerId: req.user!.id, propertyId: req.params.propertyId } });
  res.json({ success: true, message: 'Removed from favourites' });
}));

export default router;
