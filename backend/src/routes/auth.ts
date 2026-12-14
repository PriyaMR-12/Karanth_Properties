import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { Router } from 'express';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { authenticate } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimit';
import { validate, getBody } from '../middleware/validate';
import { loginSchema, registerSchema, type LoginBody, type RegisterBody } from '../validators/auth.validator';
import { ApiError } from '../utils/apiError';
import { asyncHandler } from '../utils/asyncHandler';
import { hashPassword, verifyPassword } from '../utils/password';
import { generateRefreshToken, signAccessToken, verifyAccessToken, hashToken } from '../utils/jwt';
import { REFRESH_COOKIE, setRefreshCookie, clearRefreshCookie } from '../utils/cookies';
import { serializeUser } from '../utils/serializers';

const router = Router();

async function issueSession(res: any, user: { id: string; role: 'BUYER' | 'SELLER' }) {
  await prisma.refreshToken.deleteMany({ where: { userId: user.id, expiresAt: { lt: new Date() } } });
  const { token, tokenHash } = generateRefreshToken();
  await prisma.refreshToken.create({
    data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + env.JWT_REFRESH_EXPIRES_DAYS * 86400000) },
  });
  setRefreshCookie(res, token);
  return signAccessToken({ sub: user.id, role: user.role });
}

router.post('/register', authLimiter, validate(registerSchema), asyncHandler(async (req, res) => {
  const body = getBody<RegisterBody>(req);
  const existing = await prisma.user.findUnique({ where: { email: body.email } });
  if (existing) throw new ApiError(409, 'An account with this email already exists');
  const user = await prisma.user.create({
    data: { fullName: body.fullName, email: body.email, phone: body.phone, password: await hashPassword(body.password), role: body.role },
  });
  const accessToken = await issueSession(res, user);
  res.status(201).json({ success: true, data: { user: serializeUser(user), accessToken } });
}));

router.post('/login', authLimiter, validate(loginSchema), asyncHandler(async (req, res) => {
  const body = getBody<LoginBody>(req);
  const user = await prisma.user.findUnique({ where: { email: body.email } });
  if (!user || !(await verifyPassword(body.password, user.password))) throw new ApiError(401, 'Invalid email or password');
  const accessToken = await issueSession(res, user);
  res.json({ success: true, data: { user: serializeUser(user), accessToken } });
}));

router.post('/refresh', asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
  if (!token) throw new ApiError(401, 'Session expired. Please sign in again.');
  const tokenHash = hashToken(token);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!stored || stored.expiresAt < new Date()) {
    clearRefreshCookie(res);
    throw new ApiError(401, 'Session expired. Please sign in again.');
  }
  await prisma.refreshToken.delete({ where: { id: stored.id } });
  const accessToken = await issueSession(res, stored.user);
  res.json({ success: true, data: { accessToken } });
}));

router.post('/logout', asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
  if (token) await prisma.refreshToken.deleteMany({ where: { tokenHash: hashToken(token) } });
  clearRefreshCookie(res);
  res.json({ success: true, message: 'Logged out successfully' });
}));

router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) throw new ApiError(401, 'Session expired. Please sign in again.');
  res.json({ success: true, data: { user: serializeUser(user) } });
}));

export default router;
