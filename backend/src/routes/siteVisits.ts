import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, requireRole } from '../middleware/auth';
import { validate, getBody, getQuery } from '../middleware/validate';
import { createSiteVisitSchema, siteVisitStatusSchema, type CreateSiteVisitBody, type SiteVisitStatusBody } from '../validators/siteVisit.validator';
import { listQuerySchema, type ListQuery } from '../validators/enquiry.validator';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';

const router = Router();

router.post('/', authenticate, requireRole('BUYER'), validate(createSiteVisitSchema), asyncHandler(async (req, res) => {
  const body = getBody<CreateSiteVisitBody>(req);
  const date = new Date(`${body.requestedDate}T00:00:00.000Z`);
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  if (Number.isNaN(date.getTime()) || date < today) throw new ApiError(400, 'Visit date cannot be in the past');
  const property = await prisma.property.findFirst({ where: { id: body.propertyId, status: 'AVAILABLE' } });
  if (!property) throw new ApiError(404, 'Property not found');
  const visit = await prisma.siteVisit.create({ data: { buyerId: req.user!.id, propertyId: property.id, requestedDate: date, requestedTime: body.requestedTime, message: body.message || null } });
  res.status(201).json({ success: true, data: visit, message: 'Site visit request submitted' });
}));

router.get('/buyer/site-visits', authenticate, requireRole('BUYER'), validate(listQuerySchema), asyncHandler(async (req, res) => {
  const query = getQuery<ListQuery>(req); const page = query.page ?? 1; const limit = query.limit ?? 20;
  const where: any = { buyerId: req.user!.id }; if (query.status) where.status = query.status;
  const [items, total] = await prisma.$transaction([prisma.siteVisit.findMany({ where, include: { property: { include: { images: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }), prisma.siteVisit.count({ where })]);
  res.json({ success: true, data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}));

router.get('/seller/site-visits', authenticate, requireRole('SELLER'), validate(listQuerySchema), asyncHandler(async (req, res) => {
  const query = getQuery<ListQuery>(req); const page = query.page ?? 1; const limit = query.limit ?? 20;
  const where: any = { property: { sellerId: req.user!.id } }; if (query.status) where.status = query.status;
  const [items, total] = await prisma.$transaction([prisma.siteVisit.findMany({ where, include: { buyer: { select: { id: true, fullName: true, email: true, phone: true } }, property: { select: { id: true, title: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }), prisma.siteVisit.count({ where })]);
  res.json({ success: true, data: items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}));

router.patch('/:id/status', authenticate, validate(siteVisitStatusSchema), asyncHandler(async (req, res) => {
  const body = getBody<SiteVisitStatusBody>(req);
  const visit = await prisma.siteVisit.findUnique({ where: { id: req.params.id }, include: { property: true } });
  if (!visit) throw new ApiError(404, 'Site visit request not found');
  if (req.user!.role === 'SELLER') {
    if (visit.property.sellerId !== req.user!.id) throw new ApiError(403, 'You cannot manage this site visit');
  } else {
    if (visit.buyerId !== req.user!.id) throw new ApiError(403, 'You cannot manage this site visit');
    if (body.status !== 'CANCELLED' || visit.status !== 'PENDING') throw new ApiError(400, 'This site visit cannot be cancelled');
  }
  const updated = await prisma.siteVisit.update({ where: { id: visit.id }, data: { status: body.status, suggestedDate: body.suggestedDate ? new Date(`${body.suggestedDate}T00:00:00.000Z`) : undefined, suggestedTime: body.suggestedTime, sellerNote: body.sellerNote } });
  res.json({ success: true, data: updated });
}));

export default router;
