import { z } from 'zod';

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Enter a valid time');
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date');

export const createSiteVisitSchema = z.object({
  body: z.object({
    propertyId: z.string().min(8).max(40),
    requestedDate: dateSchema,
    requestedTime: timeSchema,
    message: z.string().trim().max(1000).optional().or(z.literal('')),
  }),
});

export const siteVisitStatusSchema = z.object({
  params: z.object({ id: z.string().min(8).max(40) }),
  body: z
    .object({
      status: z.enum(['APPROVED', 'REJECTED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED']),
      suggestedDate: dateSchema.optional(),
      suggestedTime: timeSchema.optional(),
      sellerNote: z.string().trim().max(500).optional().or(z.literal('')),
    })
    .superRefine((data, ctx) => {
      if (data.status === 'RESCHEDULED' && (!data.suggestedDate || !data.suggestedTime)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Add a suggested date and time',
          path: ['suggestedDate'],
        });
      }
    }),
});

export type CreateSiteVisitBody = z.infer<typeof createSiteVisitSchema>['body'];
export type SiteVisitStatusBody = z.infer<typeof siteVisitStatusSchema>['body'];
