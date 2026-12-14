import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, requireRole } from '../middleware/auth';
import { validate, getBody, getQuery } from '../middleware/validate';
import { createEnquirySchema, enquiryStatusSchema, listQuerySchema, type CreateEnquiryBody, type ListQuery } from '../validators/enquiry.validator';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';

const router = Router();

router.post('/', authenticate, requireRole('BUYER'), validate(createEnquirySchema), asyncHandler(async (req, res) => {
  const body = getBody<CreateEnquiryBody>(req);
  const property = await prisma.property.findFirst({ where: { id: body.propertyId, status: 'AVAILABLE' } });
  if (!property) throw new ApiError(404, 'Property not found');
  const enquiry = await prisma.enquiry.create({ data: { buyerId: req.user!.id, propertyId: property.id, name: body.name, email: body.email, phone: body.phone, message: body.message } });
  res.status(201).json({ success: true, data: enquiry, message: 'Enquiry sent successfully' });
}));

router.get('/buyer/enquiries', authenticate, requireRole('BUYER'), validate(listQuerySchema), asyncHandler(async (req, res) => {
  const query = getQuery<ListQuery>(req); const page = query.page ?? 1; const limit = query.limit ?? 20;
  const where: any = { buyerId: req.user!.id }; if (query.status) where.status = query.status;
  const [items, total] = await prisma.$transaction([prisma.enquiry.findMany({ where, include: { property: { include: { images: true, seller: { select: { id: true, fullName: true, phone: true, profileImage: true } } } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }), prisma.enquiry.count({ where })]);
  res.json({ success: true, data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}));

router.get('/seller/enquiries', authenticate, requireRole('SELLER'), validate(listQuerySchema), asyncHandler(async (req, res) => {
  const query = getQuery<ListQuery>(req); const page = query.page ?? 1; const limit = query.limit ?? 20;
  const where: any = { property: { sellerId: req.user!.id } }; if (query.status) where.status = query.status;
  const [items, total] = await prisma.$transaction([prisma.enquiry.findMany({ where, include: { buyer: { select: { id: true, fullName: true, email: true, phone: true } }, property: { select: { id: true, title: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }), prisma.enquiry.count({ where })]);
  res.json({ success: true, data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}));

router.patch('/:id/status', authenticate, requireRole('SELLER'), validate(enquiryStatusSchema), asyncHandler(async (req, res) => {
  const body = getBody<{ status: 'NEW' | 'CONTACTED' | 'IN_PROGRESS' | 'CLOSED' }>(req);
  const enquiry = await prisma.enquiry.findFirst({ where: { id: req.params.id, property: { sellerId: req.user!.id } } });
  if (!enquiry) throw new ApiError(404, 'Enquiry not found');
  const updated = await prisma.enquiry.update({ where: { id: enquiry.id }, data: { status: body.status } });
  res.json({ success: true, data: updated });
}));

export default router;
