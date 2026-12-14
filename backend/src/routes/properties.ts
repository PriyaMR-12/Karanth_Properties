import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth';
import { validate, getBody, getQuery, getParams } from '../middleware/validate';
import { createPropertySchema, updatePropertySchema, statusSchema, listPropertiesSchema, type CreatePropertyBody, type UpdatePropertyBody, type ListPropertiesQuery } from '../validators/property.validator';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';
import { serializeProperty } from '../utils/serializers';

const router = Router();

router.get('/seller/properties', authenticate, requireRole('SELLER'), asyncHandler(async (req, res) => {
  const properties = await prisma.property.findMany({
    where: { sellerId: req.user!.id }, orderBy: { createdAt: 'desc' },
    include: { images: { orderBy: [{ isPrimary: 'desc' }, { createdAt: 'asc' }] }, amenities: { include: { amenity: true } } },
  });
  res.json({ success: true, data: properties.map((item) => serializeProperty(item)) });
}));

router.get('/', optionalAuth, validate(listPropertiesSchema), asyncHandler(async (req, res) => {
  const query = getQuery<ListPropertiesQuery>(req);
  const page = query.page ?? 1;
  const limit = query.limit ?? 12;
  const where: Prisma.PropertyWhereInput = { status: 'AVAILABLE' };
  if (query.listingType) where.listingType = query.listingType;
  if (query.propertyType) where.propertyType = { equals: query.propertyType, mode: 'insensitive' };
  if (query.location) {
    where.OR = ['city', 'state', 'locality', 'address'].map((field) => ({ [field]: { contains: query.location, mode: 'insensitive' } })) as Prisma.PropertyWhereInput['OR'];
  }
  if (query.q) {
    where.OR = [{ title: { contains: query.q, mode: 'insensitive' } }, { description: { contains: query.q, mode: 'insensitive' } }, { city: { contains: query.q, mode: 'insensitive' } }];
  }
  if (query.minPrice != null || query.maxPrice != null) where.price = { gte: query.minPrice, lte: query.maxPrice };
  if (query.minArea != null || query.maxArea != null) where.area = { gte: query.minArea, lte: query.maxArea };
  if (query.bedrooms != null) where.bedrooms = { gte: query.bedrooms };
  if (query.bathrooms != null) where.bathrooms = { gte: query.bathrooms };
  const orderBy: Prisma.PropertyOrderByWithRelationInput = query.sort === 'price_asc' ? { price: 'asc' } : query.sort === 'price_desc' ? { price: 'desc' } : { createdAt: 'desc' };
  const [items, total] = await prisma.$transaction([
    prisma.property.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit, include: { images: true, amenities: { include: { amenity: true } }, seller: { select: { id: true, fullName: true, phone: true, profileImage: true, createdAt: true } } } }),
    prisma.property.count({ where }),
  ]);
  const favoriteIds = req.user?.role === 'BUYER' ? new Set((await prisma.favorite.findMany({ where: { buyerId: req.user.id, propertyId: { in: items.map((item) => item.id) } }, select: { propertyId: true } })).map((item) => item.propertyId)) : new Set<string>();
  res.json({ success: true, data: items.map((item) => serializeProperty(item, { includeSeller: true, isFavorited: favoriteIds.has(item.id) })), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}));

router.get('/:id', optionalAuth, asyncHandler(async (req, res) => {
  const property = await prisma.property.findFirst({
    where: { id: req.params.id, status: { in: req.user?.role === 'SELLER' ? ['DRAFT', 'AVAILABLE', 'SOLD', 'RENTED'] : ['AVAILABLE'] } },
    include: { images: { orderBy: [{ isPrimary: 'desc' }, { createdAt: 'asc' }] }, amenities: { include: { amenity: true } }, seller: { select: { id: true, fullName: true, phone: true, profileImage: true, createdAt: true } } },
  });
  if (!property) throw new ApiError(404, 'Property not found');
  if (req.user?.role === 'SELLER' && property.sellerId !== req.user.id) throw new ApiError(404, 'Property not found');
  const isFavorited = req.user?.role === 'BUYER' ? Boolean(await prisma.favorite.findUnique({ where: { buyerId_propertyId: { buyerId: req.user.id, propertyId: property.id } } })) : false;
  res.json({ success: true, data: serializeProperty(property, { includeSeller: true, includeSellerPhone: Boolean(req.user), isFavorited }) });
}));

router.post('/', authenticate, requireRole('SELLER'), validate(createPropertySchema), asyncHandler(async (req, res) => {
  const body = getBody<CreatePropertyBody>(req);
  const property = await prisma.property.create({
    data: {
      sellerId: req.user!.id, title: body.title, description: body.description, propertyType: body.propertyType, listingType: body.listingType,
      price: body.price, bedrooms: body.bedrooms, bathrooms: body.bathrooms, balconies: body.balconies, area: body.area, areaUnit: body.areaUnit,
      country: body.country, state: body.state, city: body.city, locality: body.locality, address: body.address, pincode: body.pincode,
      furnishingStatus: body.furnishingStatus, parking: body.parking, floorNumber: body.floorNumber, totalFloors: body.totalFloors,
      propertyAge: body.propertyAge, features: body.features, status: body.status,
      images: { create: body.images.map((image, index) => ({ imageUrl: image.imageUrl, publicId: image.publicId, isPrimary: image.isPrimary ?? index === 0 })) },
      amenities: { create: await Promise.all(body.amenities.map(async (name) => ({ amenity: { connectOrCreate: { where: { name }, create: { name } } } }))) },
    }, include: { images: true, amenities: { include: { amenity: true } } },
  });
  res.status(201).json({ success: true, data: serializeProperty(property) });
}));

router.put('/:id', authenticate, requireRole('SELLER'), validate(updatePropertySchema), asyncHandler(async (req, res) => {
  const body = getBody<UpdatePropertyBody>(req);
  const params = getParams<{ id: string }>(req);
  const existing = await prisma.property.findFirst({ where: { id: params.id, sellerId: req.user!.id } });
  if (!existing) throw new ApiError(404, 'Property not found');
  const property = await prisma.property.update({
    where: { id: params.id },
    data: { title: body.title, description: body.description, propertyType: body.propertyType, listingType: body.listingType, price: body.price, bedrooms: body.bedrooms, bathrooms: body.bathrooms, balconies: body.balconies, area: body.area, areaUnit: body.areaUnit, country: body.country, state: body.state, city: body.city, locality: body.locality, address: body.address, pincode: body.pincode, furnishingStatus: body.furnishingStatus, parking: body.parking, floorNumber: body.floorNumber, totalFloors: body.totalFloors, propertyAge: body.propertyAge, features: body.features, amenities: { deleteMany: {}, create: await Promise.all(body.amenities.map(async (name) => ({ amenity: { connectOrCreate: { where: { name }, create: { name } } } }))) } },
    include: { images: true, amenities: { include: { amenity: true } } },
  });
  res.json({ success: true, data: serializeProperty(property) });
}));

router.delete('/:id', authenticate, requireRole('SELLER'), asyncHandler(async (req, res) => {
  const property = await prisma.property.findFirst({ where: { id: req.params.id, sellerId: req.user!.id } });
  if (!property) throw new ApiError(404, 'Property not found');
  await prisma.property.delete({ where: { id: property.id } });
  res.json({ success: true, message: 'Property deleted successfully' });
}));

router.patch('/:id/status', authenticate, requireRole('SELLER'), validate(statusSchema), asyncHandler(async (req, res) => {
  const existing = await prisma.property.findFirst({ where: { id: req.params.id, sellerId: req.user!.id } });
  if (!existing) throw new ApiError(404, 'Property not found');
  const body = getBody<{ status: 'DRAFT' | 'AVAILABLE' | 'SOLD' | 'RENTED' }>(req);
  const property = await prisma.property.update({ where: { id: existing.id }, data: { status: body.status }, include: { images: true, amenities: { include: { amenity: true } } } });
  res.json({ success: true, data: serializeProperty(property) });
}));

export default router;
