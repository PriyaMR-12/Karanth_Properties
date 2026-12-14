import { z } from 'zod';
import { emptyToUndefined } from './common';

const imageSchema = z.object({
  imageUrl: z.string().url().max(500),
  publicId: z.string().min(1).max(200),
  isPrimary: z.boolean().optional(),
});

const optionalInt = z.number().int().min(0).max(200).nullable().optional();

export const propertyFieldsSchema = z
  .object({
    title: z.string().trim().min(5, 'Title should be at least 5 characters').max(140),
    description: z.string().trim().min(30, 'Description should be at least 30 characters').max(5000),
    propertyType: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .regex(/^[\p{L}\s]+$/u, 'Enter a valid property type'),
    listingType: z.enum(['SALE', 'RENT']),
    price: z.number().positive('Enter a valid price').max(1_000_000_000_000),
    bedrooms: z.number().int().min(0).max(50),
    bathrooms: z.number().int().min(0).max(50),
    balconies: z.number().int().min(0).max(20).optional().default(0),
    area: z.number().positive('Enter a valid area').max(1_000_000),
    areaUnit: z.enum(['SQFT', 'SQM', 'ACRES']),
    country: z.string().trim().min(2).max(60),
    state: z.string().trim().min(2).max(60),
    city: z.string().trim().min(2).max(60),
    locality: z.string().trim().min(2).max(80),
    address: z.string().trim().min(5).max(300),
    pincode: z.string().trim().regex(/^[A-Za-z0-9]{4,10}$/, 'Enter a valid PIN code'),
    furnishingStatus: z.enum(['UNFURNISHED', 'SEMI_FURNISHED', 'FULLY_FURNISHED']),
    parking: z.boolean().optional().default(false),
    floorNumber: optionalInt,
    totalFloors: optionalInt,
    propertyAge: optionalInt,
    features: z.array(z.string().trim().min(1).max(80)).max(20).optional().default([]),
    amenities: z.array(z.string().trim().min(2).max(40)).max(30).optional().default([]),
  })
  .superRefine((data, ctx) => {
    if (data.floorNumber != null && data.totalFloors != null && data.floorNumber > data.totalFloors) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Floor number cannot exceed total floors',
        path: ['floorNumber'],
      });
    }
  });

export const createPropertySchema = z.object({
  body: propertyFieldsSchema
    .and(
      z.object({
        images: z.array(imageSchema).max(12).optional().default([]),
        status: z.enum(['DRAFT', 'AVAILABLE']).optional().default('AVAILABLE'),
      }),
    )
    .superRefine((data, ctx) => {
      if (data.status === 'AVAILABLE' && data.images.length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Add at least one image before publishing',
          path: ['images'],
        });
      }
    }),
});

export const updatePropertySchema = z.object({
  params: z.object({ id: z.string().min(8).max(40) }),
  body: propertyFieldsSchema,
});

export const statusSchema = z.object({
  params: z.object({ id: z.string().min(8).max(40) }),
  body: z.object({
    status: z.enum(['DRAFT', 'AVAILABLE', 'SOLD', 'RENTED']),
  }),
});

const optionalNumber = z.preprocess(emptyToUndefined, z.coerce.number().nonnegative().optional());
const optionalIntQuery = z.preprocess(emptyToUndefined, z.coerce.number().int().min(0).optional());

export const listPropertiesSchema = z.object({
  query: z
    .object({
      page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional()),
      limit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(48).optional()),
      location: z.preprocess(emptyToUndefined, z.string().trim().max(80).optional()),
      listingType: z.preprocess(emptyToUndefined, z.enum(['SALE', 'RENT']).optional()),
      propertyType: z.preprocess(emptyToUndefined, z.string().trim().max(40).optional()),
      minPrice: optionalNumber,
      maxPrice: optionalNumber,
      bedrooms: optionalIntQuery,
      bathrooms: optionalIntQuery,
      minArea: optionalNumber,
      maxArea: optionalNumber,
      sort: z.preprocess(emptyToUndefined, z.enum(['newest', 'price_asc', 'price_desc']).optional()),
      q: z.preprocess(emptyToUndefined, z.string().trim().max(80).optional()),
    })
    .superRefine((data, ctx) => {
      if (data.minPrice != null && data.maxPrice != null && data.minPrice > data.maxPrice) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Minimum price cannot exceed maximum price',
          path: ['minPrice'],
        });
      }
      if (data.minArea != null && data.maxArea != null && data.minArea > data.maxArea) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Minimum area cannot exceed maximum area',
          path: ['minArea'],
        });
      }
    }),
});

export const discardImagesSchema = z.object({
  body: z.object({
    publicIds: z.array(z.string().min(1).max(200)).min(1).max(12),
  }),
});

export type CreatePropertyBody = z.infer<typeof createPropertySchema>['body'];
export type UpdatePropertyBody = z.infer<typeof updatePropertySchema>['body'];
export type ListPropertiesQuery = z.infer<typeof listPropertiesSchema>['query'];
export type PropertyImageInput = z.infer<typeof imageSchema>;
