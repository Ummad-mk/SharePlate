import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'AI rate limit reached, please enter details manually', code: 'AI_RATE_LIMITED' }
});

const suggestionSchema = z.object({
  name: z.string().min(2),
  foodType: z.enum(['cooked', 'bakery', 'packaged', 'fruit_veg', 'drinks', 'other']),
  estimatedQty: z.number().int().min(1).max(1000),
  unit: z.enum(['meals', 'plates', 'kg', 'packs', 'pieces']),
  requiresDonorReview: z.literal(true),
  safetyVerifiedByAI: z.literal(false)
});

router.post('/photo-to-listing', requireAuth, aiLimiter, (req, res) => {
  const hint = String(req.body?.hint || '').toLowerCase();
  let draft = {
    name: 'Freshly Prepared Surplus Meal Trays',
    foodType: 'cooked',
    estimatedQty: 30,
    unit: 'meals',
    requiresDonorReview: true,
    safetyVerifiedByAI: false
  };

  if (hint.includes('bakery') || hint.includes('bread') || hint.includes('naan')) {
    draft = { ...draft, name: 'Assorted Bakery Loaves & Pastries', foodType: 'bakery', estimatedQty: 25, unit: 'packs' };
  } else if (hint.includes('fruit') || hint.includes('veg') || hint.includes('produce')) {
    draft = { ...draft, name: 'Fresh Seasonal Produce Crates', foodType: 'fruit_veg', estimatedQty: 15, unit: 'kg' };
  }

  const validated = suggestionSchema.parse(draft);
  res.json({ suggestion: validated, source: 'deterministic_fallback' });
});

router.post('/roman-urdu', requireAuth, aiLimiter, (req, res) => {
  const title = String(req.body?.title || 'Taza Khana').trim();
  const quantity = String(req.body?.quantity || '25 servings').trim();
  const areaName = String(req.body?.areaName || 'Lahore').trim();

  const text = `${areaName} mein ${title} (${quantity}) dastiyab hai. Mehfooz aur saaf packing mein, fori pickup ke liye claim karein.`;
  res.json({ romanUrdu: text });
});

router.post('/spam-check', requireAuth, requireRole('admin'), (req, res) => {
  const text = String(req.body?.text || '').toLowerCase();
  const spamSignals = ['http://', 'https://', 'crypto', 'whatsapp me for money', 'buy now'].filter((s) =>
    text.includes(s)
  );
  res.json({
    flagged: spamSignals.length > 0,
    signals: spamSignals
  });
});

export default router;
