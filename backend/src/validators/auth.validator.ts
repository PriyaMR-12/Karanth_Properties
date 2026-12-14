import { z } from 'zod';
import { emailSchema, nameSchema, passwordSchema, phoneSchema } from './common';

export const registerSchema = z.object({
  body: z
    .object({
      fullName: nameSchema,
      email: emailSchema,
      phone: phoneSchema,
      password: passwordSchema,
      confirmPassword: z.string().min(1, 'Confirm your password'),
      role: z.enum(['BUYER', 'SELLER']),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }),
});

export const loginSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z.string().min(1, 'Enter your password').max(72),
  }),
});

export type RegisterBody = z.infer<typeof registerSchema>['body'];
export type LoginBody = z.infer<typeof loginSchema>['body'];
