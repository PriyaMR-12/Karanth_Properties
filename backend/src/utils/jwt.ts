import crypto from 'crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Role } from '@prisma/client';
import { env } from '../config/env';
import { ApiError } from './apiError';

export interface AccessTokenPayload {
  sub: string;
  role: Role;
}

export function signAccessToken(payload: AccessTokenPayload) {
  const options: SignOptions = {
    expiresIn: env.JWT_ACCESS_EXPIRES as SignOptions['expiresIn'],
  };
  return jwt.sign({ ...payload, type: 'access' }, env.JWT_SECRET, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded === 'string' || decoded.type !== 'access' || !decoded.sub || !decoded.role) {
      throw new ApiError(401, 'Session expired. Please sign in again.');
    }
    if (decoded.role !== 'BUYER' && decoded.role !== 'SELLER') {
      throw new ApiError(401, 'Session expired. Please sign in again.');
    }
    return { sub: decoded.sub, role: decoded.role };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, 'Session expired. Please sign in again.');
  }
}

export function generateRefreshToken() {
  const token = crypto.randomBytes(48).toString('hex');
  return { token, tokenHash: hashToken(token) };
}

export function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
