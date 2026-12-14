import { z } from 'zod';
import { emailSchema, emptyToUndefined, nameSchema, phoneSchema } from './common';

export const createEnquirySchema = z.object({
  body: z.object({
    propertyId: z.string().min(8).max(40),
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    message: z.string().trim().min(10, 'Message should be at least 10 characters').max(2000),
  }),
});

export const enquiryStatusSchema = z.object({
  params: z.object({ id: z.string().min(8).max(40) }),
  body: z.object({
    status: z.enum(['NEW', 'CONTACTED', 'IN_PROGRESS', 'CLOSED']),
  }),
});

export const listQuerySchema = z.object({
  query: z.object({
    page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional()),
    limit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(50).optional()),
    status: z.preprocess(emptyToUndefined, z.string().optional()),
  }),
});

export type CreateEnquiryBody = z.infer<typeof createEnquirySchema>['body'];
export type ListQuery = z.infer<typeof listQuerySchema>['query'];
