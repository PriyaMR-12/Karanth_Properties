import type { NextFunction, Request, Response } from 'express';
import type { Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ApiError } from '../utils/apiError';
import { verifyAccessToken } from '../utils/jwt';

async function resolveUser(token: string) {
  const payload = verifyAccessToken(token);
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, role: true, email: true },
  });
  if (!user || user.role !== payload.role) {
    throw new ApiError(401, 'Session expired. Please sign in again.');
  }
  return user;
}

function readBearer(req: Request) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim();
}

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = readBearer(req);
    if (!token) {
      next(new ApiError(401, 'Authentication required'));
      return;
    }
    req.user = await resolveUser(token);
    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = readBearer(req);
    if (!token) {
      next();
      return;
    }
    req.user = await resolveUser(token);
    next();
  } catch {
    next();
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission to perform this action'));
      return;
    }
    next();
  };
}
