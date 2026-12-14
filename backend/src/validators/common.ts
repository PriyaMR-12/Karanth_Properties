import { z } from 'zod';

export function emptyToUndefined(value: unknown) {
  if (Array.isArray(value)) value = value[0];
  if (value === '' || value === undefined || value === null) return undefined;
  return value;
}

export const phoneSchema = z.preprocess(
  (value) => (typeof value === 'string' ? value.replace(/[\s()-]/g, '') : value),
  z.string().regex(/^\+?[0-9]{10,15}$/, 'Enter a valid phone number'),
);

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Enter your full name')
  .max(80)
  .regex(/^[\p{L}\s.'-]+$/u, 'Enter a valid name');

export const emailSchema = z
  .string()
  .trim()
  .email('Enter a valid email address')
  .max(120)
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must include a letter')
  .regex(/[0-9]/, 'Password must include a number');

export const idParamSchema = z.object({
  params: z.object({
    id: z.string().min(8).max(40),
  }),
});

export const propertyIdParamSchema = z.object({
  params: z.object({
    propertyId: z.string().min(8).max(40),
  }),
});
