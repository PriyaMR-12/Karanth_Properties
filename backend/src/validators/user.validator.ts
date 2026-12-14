import { z } from 'zod';
import { emailSchema, nameSchema, passwordSchema, phoneSchema } from './common';

export const updateProfileSchema = z.object({
  body: z.object({
    fullName: nameSchema,
    phone: phoneSchema,
  }),
});

export const changePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1, 'Enter your current password').max(72),
      newPassword: passwordSchema,
      confirmPassword: z.string().min(1, 'Confirm your new password'),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }),
});

export const contactSchema = z.object({
  body: z.object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    message: z.string().trim().min(10, 'Message should be at least 10 characters').max(2000),
  }),
});

export type UpdateProfileBody = z.infer<typeof updateProfileSchema>['body'];
export type ChangePasswordBody = z.infer<typeof changePasswordSchema>['body'];
export type ContactBody = z.infer<typeof contactSchema>['body'];
