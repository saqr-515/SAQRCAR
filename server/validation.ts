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

const optionalText = (max: number) => z.string().trim().max(max).optional();
const honeypot = z.string().max(0).optional();

export const bookingSchema = z
  .object({
    carId: z.string().trim().min(1).max(100),
    fullName: z.string().trim().min(2).max(100),
    phone: phoneSchema,
    email: z.string().trim().email().max(254).optional(),
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional(),
    pickupLocation: z.string().trim().min(2).max(160),
    notes: optionalText(1000),
    website: honeypot,
  })
  .strict()
  .refine((value) => !value.startDate || !value.endDate || value.endDate >= value.startDate, {
    message: 'End date must not be before start date',
    path: ['endDate'],
  });

export const serviceInquirySchema = z
  .object({
    fullName: z.string().trim().min(2).max(100),
    phone: phoneSchema,
    location: z.string().trim().min(2).max(160),
    actionType: z.enum(['test-drive', 'quote', 'showroom', 'maintenance', 'financing']),
    date: dateSchema.optional(),
    notes: optionalText(1000),
    website: honeypot,
  })
  .strict();

export const phoneLoginSchema = z.object({ phone: phoneSchema }).strict();

export const adminLoginSchema = z
  .object({
    username: z.string().trim().min(1).max(100),
    password: z.string().min(1).max(512),
  })
  .strict();

export const adminSetupSchema = z
  .object({
    setupToken: z.string().min(1).max(512),
    password: z.string().min(12).max(512),
    passwordConfirmation: z.string().min(12).max(512),
  })
  .strict()
  .refine((value) => value.password === value.passwordConfirmation, {
    message: 'Passwords do not match',
    path: ['passwordConfirmation'],
  });

export const leadStatusSchema = z.enum(['new', 'contacted', 'confirmed', 'completed', 'cancelled']);
export const carStatusSchema = z.enum(['available', 'reserved', 'sold', 'archived']);

export const leadUpdateSchema = z
  .object({
    status: leadStatusSchema,
    adminNotes: z.string().trim().max(2000).nullable().optional(),
  })
  .strict();

export const siteSettingsSchema = z
  .object({
    branches: z
      .array(
        z
          .object({
            nameAr: z.string().trim().min(1).max(160),
            nameEn: z.string().trim().min(1).max(160),
          })
          .strict(),
      )
      .min(1)
      .max(20),
    phoneNumbers: z.array(phoneSchema).min(1).max(10),
    heroStatAr: z.string().trim().min(1).max(160),
    heroStatEn: z.string().trim().min(1).max(160),
  })
  .strict();

const specItemSchema = z
  .object({
    keyAr: z.string().trim().max(160),
    keyEn: z.string().trim().max(160),
    valueAr: z.string().trim().max(300),
    valueEn: z.string().trim().max(300),
  })
  .strict();

const specGroupSchema = z
  .object({
    groupNameAr: z.string().trim().max(160),
    groupNameEn: z.string().trim().max(160),
    items: z.array(specItemSchema).max(50),
  })
  .strict();

const urlSchema = z.string().trim().max(2048).refine((value) => {
  if (value.startsWith('/')) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}, 'Image must be an http(s) URL or a site path');

export const MAX_CAR_IMAGE_BYTES = 2 * 1024 * 1024;
const DATA_IMAGE_PATTERN = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

// The main car image may be an http(s) URL, a site path, or an uploaded
// JPEG/PNG/WebP file stored as a data URL (at most 2 MB decoded).
const imageSchema = z
  .string()
  .trim()
  .max(Math.ceil(MAX_CAR_IMAGE_BYTES / 3) * 4 + 64)
  .refine((value) => {
    const match = DATA_IMAGE_PATTERN.exec(value);
    if (!match) return urlSchema.safeParse(value).success;
    const base64 = match[2];
    if (base64.length % 4 !== 0) return false;
    const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
    const decodedBytes = (base64.length / 4) * 3 - padding;
    return decodedBytes > 0 && decodedBytes <= MAX_CAR_IMAGE_BYTES;
  }, 'Image must be an http(s) URL, a site path, or an uploaded JPEG, PNG, or WebP file up to 2 MB');

export const carSchema = z
  .object({
    id: z.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/, 'Car ID must use letters, numbers, hyphens, or underscores'),
    nameAr: z.string().trim().min(1).max(220),
    nameEn: z.string().trim().min(1).max(220),
    brandAr: z.string().trim().min(1).max(100),
    brandEn: z.string().trim().min(1).max(100),
    model: z.string().trim().min(1).max(120),
    category: z.enum(['الكل', 'السيدان', 'السيارات متعددة الاستخدامات SUV', 'الهجينة HEV', 'العائلية والفخمة']),
    price: z.number().finite().min(0).max(100_000_000),
    pricePerMonth: z.number().finite().min(0).max(10_000_000).optional(),
    year: z.number().int().min(1900).max(2100),
    mileage: z.number().finite().min(0).max(10_000_000),
    transmission: z.enum(['أوتوماتيك', 'يدوي']),
    fuelType: z.enum(['بنزين', 'كهرباء', 'هجين']),
    bodyTypeAr: z.string().trim().max(120),
    bodyTypeEn: z.string().trim().max(120),
    engineAr: z.string().trim().max(220),
    engineEn: z.string().trim().max(220),
    drivetrainAr: z.string().trim().max(160),
    drivetrainEn: z.string().trim().max(160),
    locationAr: z.string().trim().max(220),
    locationEn: z.string().trim().max(220),
    conditionTagAr: z.string().trim().max(120),
    conditionTagEn: z.string().trim().max(120),
    seats: z.number().int().min(1).max(30),
    image: imageSchema,
    gallery: z.array(urlSchema).max(30),
    featuresAr: z.array(z.string().trim().max(300)).max(60),
    featuresEn: z.array(z.string().trim().max(300)).max(60),
    specs: z.array(specGroupSchema).max(30),
    rating: z.number().finite().min(0).max(5),
    reviewsCount: z.number().int().min(0).max(10_000_000),
    isFeatured: z.boolean().optional(),
    isNew: z.boolean().optional(),
    descriptionAr: z.string().trim().max(5000),
    descriptionEn: z.string().trim().max(5000),
    createdAt: z.string().datetime().optional(),
  })
  .strict();

export const adminCarSchema = z
  .object({
    car: carSchema,
    status: carStatusSchema,
    isPublished: z.boolean(),
  })
  .strict();

export function validationErrors(error: z.ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}
