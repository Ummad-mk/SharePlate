import { z } from 'zod';

const geoPoint = z.object({
  type: z.literal('Point').default('Point'),
  coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])
});

const safeImageUrlSchema = z
  .string()
  .trim()
  .max(2_000_000)
  .refine(
    (val) =>
      !val ||
      val.startsWith('https://') ||
      val.startsWith('http://') ||
      val.startsWith('/') ||
      /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(val),
    'Image URL must be an http(s) link, relative path, or base64 JPEG/PNG/WebP image'
  );

const validDateString = z
  .string()
  .min(4)
  .refine((val) => !Number.isNaN(new Date(val).getTime()), 'Must be a valid date');

export const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['donor', 'volunteer']).default('donor'),
  phone: z.string().trim().max(30).optional().default(''),
  orgName: z.string().trim().max(120).optional().default(''),
  baseLocation: geoPoint.optional(),
  radiusKm: z.number().min(1).max(50).optional().default(5),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Terms of Service to create an account' })
  })
});

export const verifyEmailSchema = z
  .object({
    email: z.string().trim().email(),
    token: z.string().trim().min(16).max(128).optional(),
    code: z.string().trim().regex(/^\d{6}$/, 'Code must be 6 digits').optional()
  })
  .refine((v) => v.token || v.code, { message: 'Provide the 6-digit code or the verification link token' });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email()
});

export const resetPasswordSchema = z
  .object({
    email: z.string().trim().email(),
    token: z.string().trim().min(16).max(128).optional(),
    code: z.string().trim().regex(/^\d{6}$/, 'Code must be 6 digits').optional(),
    password: z.string().min(8).max(128)
  })
  .refine((v) => v.token || v.code, { message: 'Provide the 6-digit code or the reset link token' });

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});

export const googleAuthSchema = z.object({
  idToken: z.string().min(20),
  role: z.enum(['donor', 'volunteer']).optional().default('donor')
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  orgName: z.string().trim().max(120).optional(),
  baseLocation: geoPoint.optional(),
  radiusKm: z.number().min(1).max(50).optional(),
  nickname: z.string().trim().max(40).optional(),
  showOnLeaderboard: z.boolean().optional(),
  preferences: z
    .object({
      foodTypes: z.array(z.string()).optional(),
      minQty: z.number().min(0).optional(),
      quietHours: z
        .object({
          start: z.string().optional(),
          end: z.string().optional()
        })
        .optional(),
      emailAlerts: z.boolean().optional()
    })
    .optional()
});

const itemSchema = z.object({
  name: z.string().trim().min(2).max(120),
  foodType: z.enum(['cooked', 'bakery', 'packaged', 'fruit_veg', 'drinks', 'other']),
  unit: z.enum(['meals', 'plates', 'kg', 'packs', 'pieces']).default('meals'),
  mealsPerUnit: z.number().min(0.1).max(100).optional().default(1),
  totalQty: z.number().int().min(1),
  bestBefore: validDateString,
  photoUrl: safeImageUrlSchema.optional().default(''),
  note: z.string().trim().max(300).optional().default(''),
  safetyChecks: z.object({
    cooked: z.literal(true),
    covered: z.literal(true),
    storedProperly: z.literal(true),
    noLeftoversFromPlates: z.literal(true)
  })
});

export const createDonationSchema = z.object({
  address: z.string().trim().min(4).max(240),
  areaName: z.string().trim().min(2).max(120),
  location: geoPoint,
  pickupWindowStart: validDateString,
  pickupWindowEnd: validDateString,
  allowPartial: z.boolean().optional().default(true),
  minPortion: z.number().int().min(1).optional().default(1),
  isWeddingSurplus: z.boolean().optional().default(false),
  items: z.array(itemSchema).min(1).max(10)
});

export const updateDonationSchema = z.object({
  address: z.string().trim().min(4).max(240).optional(),
  areaName: z.string().trim().min(2).max(120).optional(),
  location: geoPoint.optional(),
  pickupWindowStart: validDateString.optional(),
  pickupWindowEnd: validDateString.optional(),
  allowPartial: z.boolean().optional(),
  minPortion: z.number().int().min(1).optional(),
  isWeddingSurplus: z.boolean().optional(),
  items: z.array(itemSchema).min(1).max(10).optional()
});

export const handoverSchema = z.object({
  photoUrl: safeImageUrlSchema.optional().default(''),
  tempC: z.union([z.number(), z.string(), z.null()]).optional(),
  notes: z.string().trim().max(300).optional().default('')
});

export const createScheduleSchema = z.object({
  title: z.string().trim().min(3).max(120),
  foodType: z.enum(['cooked', 'bakery', 'packaged', 'fruit_veg', 'drinks', 'other']).optional().default('cooked'),
  unit: z.enum(['meals', 'plates', 'kg', 'packs', 'pieces']).optional().default('meals'),
  totalQty: z.number().int().min(1).max(10000).optional().default(30),
  areaName: z.string().trim().min(2).max(120).optional().default('Gulberg III'),
  address: z.string().trim().min(4).max(240).optional().default('Gulberg III, Lahore'),
  cadence: z.enum(['daily', 'weekends', 'weekly']).optional().default('daily'),
  pickupHour: z.number().int().min(0).max(23).optional().default(22)
});

export const updateReportSchema = z.object({
  status: z.enum(['open', 'reviewed', 'resolved', 'dismissed']).optional().default('resolved'),
  adminNote: z.string().trim().max(1000).optional().default('')
});

export const pushSubscribeSchema = z.object({
  subscription: z.object({
    endpoint: z.string().trim().url().refine((u) => u.startsWith('https://'), 'Endpoint must use HTTPS'),
    keys: z.object({
      p256dh: z.string().trim().min(1).max(256),
      auth: z.string().trim().min(1).max(256)
    })
  })
});

export const createClaimSchema = z.object({
  lines: z
    .array(
      z.object({
        itemId: z.string().min(8),
        qty: z.number().int().min(1)
      })
    )
    .min(1)
});

export const confirmClaimSchema = z.object({
  code: z.string().trim().regex(/^\d{4}$/, 'Code must be 4 digits')
});

export const messageSchema = z.object({
  text: z.string().trim().min(1).max(500),
  quickReplyKey: z.string().trim().max(40).optional().default('')
});

export const ratingSchema = z.object({
  stars: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional().default('')
});

export const reportSchema = z.object({
  reason: z.string().trim().min(3).max(500),
  messageId: z.string().optional().nullable()
});
