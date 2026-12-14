import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate } from '../middleware/auth';
import { validate, getBody } from '../middleware/validate';
import { updateProfileSchema, changePasswordSchema, contactSchema, type UpdateProfileBody, type ChangePasswordBody, type ContactBody } from '../validators/user.validator';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';
import { verifyPassword, hashPassword } from '../utils/password';
import { serializeUser } from '../utils/serializers';

const router = Router();

router.post('/contact', validate(contactSchema), asyncHandler(async (req, res) => {
  const body = getBody<ContactBody>(req);
  await prisma.contactMessage.create({ data: body });
  res.status(201).json({ success: true, message: 'Your message has been sent' });
}));

router.use(authenticate);

router.get('/profile', asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) throw new ApiError(404, 'Profile not found');
  res.json({ success: true, data: serializeUser(user) });
}));

router.put('/profile', validate(updateProfileSchema), asyncHandler(async (req, res) => {
  const body = getBody<UpdateProfileBody>(req);
  const user = await prisma.user.update({ where: { id: req.user!.id }, data: { fullName: body.fullName, phone: body.phone } });
  res.json({ success: true, data: serializeUser(user) });
}));

router.patch('/change-password', validate(changePasswordSchema), asyncHandler(async (req, res) => {
  const body = getBody<ChangePasswordBody>(req);
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user || !(await verifyPassword(body.currentPassword, user.password))) throw new ApiError(400, 'Current password is incorrect');
  await prisma.user.update({ where: { id: user.id }, data: { password: await hashPassword(body.newPassword) } });
  res.json({ success: true, message: 'Password changed successfully' });
}));

export default router;
