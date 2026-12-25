import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { User } from '../models/User.js';

function haversineKm([lng1, lat1], [lng2, lat2]) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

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

router.post('/match-shelters', requireAuth, requireRole('donor', 'admin'), aiLimiter, async (req, res, next) => {
  try {
    const lat = Number(req.body?.lat ?? 31.5135);
    const lng = Number(req.body?.lng ?? 74.3512);
    const totalQty = Math.max(1, Number(req.body?.totalQty) || 30);
    const foodType = String(req.body?.foodType || 'cooked');

    const volunteers = await User.find({ role: 'volunteer', isVerified: true })
      .select('name orgName baseLocation radiusKm preferences')
      .limit(20);

    const ranked = volunteers
      .map((v) => {
        const coords = v.baseLocation?.coordinates || [74.33, 31.5];
        const distKm = Number(haversineKm([lng, lat], coords).toFixed(1));
        const prefTypes = v.preferences?.foodTypes || [];
        const matchesPref = prefTypes.length === 0 || prefTypes.includes(foodType);
        const withinRadius = distKm <= (v.radiusKm || 10);
        const score = (withinRadius ? 50 : 10) + (matchesPref ? 25 : 0) - distKm;
        return {
          id: v._id.toString(),
          name: v.orgName || v.name,
          distanceKm: distKm,
          matchesPref,
          score
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const splitCount = Math.max(1, ranked.length);
    const perShelter = Math.max(1, Math.floor(totalQty / splitCount));
    const matches = ranked.map((m, idx) => ({
      ...m,
      suggestedQty: idx === 0 ? totalQty - perShelter * (splitCount - 1) : perShelter
    }));

    res.json({ matches });
  } catch (err) {
    next(err);
  }
});

export default router;
