import { z } from 'zod';

const phoneSchema = z
  .string()
  .trim()
  .max(20)
  .regex(/^\+?[0-9\s()-]+$/, 'Enter a valid phone number')
  .refine((value) => {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 8 && digits.length <= 15;
  }, 'Enter a valid phone number');

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  }, 'Enter a valid date');

export const bookingSchema = z
  .object({
    carId: z.string().trim().min(1).max(100),
    fullName: z.string().trim().min(2).max(100),
    phone: phoneSchema,
    email: z.string().trim().email().max(254).optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    pickupLocation: z.string().trim().min(2).max(160),
    notes: z.string().trim().max(1000).optional()
  })
  .strict()
  .refine(
    (value) => !value.startDate || !value.endDate || value.endDate >= value.startDate,
    { message: 'End date must not be before start date', path: ['endDate'] }
  );

export const serviceInquirySchema = z
  .object({
    fullName: z.string().trim().min(2).max(100),
    phone: phoneSchema,
    location: z.string().trim().min(2).max(160),
    actionType: z.enum(['test-drive', 'quote', 'showroom', 'maintenance', 'financing']),
    date: dateSchema.optional(),
    notes: z.string().trim().max(1000).optional()
  })
  .strict();

export const phoneLoginSchema = z
  .object({
    phone: phoneSchema
  })
  .strict();

export const carsQuerySchema = z
  .object({
    category: z.string().trim().max(100).optional(),
    brand: z.string().trim().max(100).optional(),
    transmission: z.string().trim().max(100).optional(),
    fuelType: z.string().trim().max(100).optional(),
    condition: z.string().trim().max(100).optional(),
    maxPrice: z.coerce.number().finite().min(0).max(100_000_000).optional(),
    search: z.string().trim().max(100).optional(),
    sortBy: z
      .enum(['latest', 'price-asc', 'price-desc', 'mileage-asc', 'year-desc'])
      .optional()
  })
  .strict();

export function validationErrorResponse(error: z.ZodError) {
  return {
    success: false,
    code: 'VALIDATION_ERROR',
    message: 'Please check the submitted fields',
    errors: error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message
    }))
  };
}
