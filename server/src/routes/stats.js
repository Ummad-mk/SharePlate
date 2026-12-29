import { Router } from 'express';
import { Claim } from '../models/Claim.js';
import { Dispatch } from '../models/Dispatch.js';
import { Donation } from '../models/Donation.js';
import { User } from '../models/User.js';
import { Badge } from '../models/Badge.js';
import { cacheResponse } from '../middleware/cache.js';
import { toPublicLocation } from '../utils/geo.js';

const router = Router();

export function computeBadgesForMetrics({ rescues, meals, avgPickupMins }) {
  const badges = [];
  if (rescues >= 1) badges.push({ key: 'first_rescue', label: 'First Rescue' });
  if (meals >= 10) badges.push({ key: 'ten_meals_saved', label: '10 Meals Saved' });
  if (avgPickupMins !== null && avgPickupMins <= 30) {
    badges.push({ key: 'fast_responder', label: 'Fast Responder' });
  }
  if (rescues >= 3) badges.push({ key: 'reliable', label: 'Reliable' });
  return badges;
}

router.get('/leaderboard', cacheResponse(120, 'stats'), async (req, res, next) => {
  try {
    const period = req.query.period || 'all';
    const since =
      period === 'week'
        ? new Date(Date.now() - 7 * 24 * 3600_000)
        : period === 'month'
          ? new Date(Date.now() - 30 * 24 * 3600_000)
          : null;

    const claimFilter = { status: 'picked_up' };
    if (since) claimFilter.confirmedAt = { $gte: since };

    const [claims, savedBadgesCount] = await Promise.all([
      Claim.find(claimFilter)
        .select('claimantId donationId lines confirmedBy confirmedAt claimedAt')
        .populate('claimantId', 'name orgName nickname showOnLeaderboard role')
        .populate('donationId', 'donorId items areaName')
        .lean(),
      Badge.countDocuments()
    ]);

    const donorIds = [...new Set(claims.map((c) => c.donationId?.donorId?.toString()).filter(Boolean))];
    const donors = await User.find({ _id: { $in: donorIds } })
      .select('name orgName nickname showOnLeaderboard')
      .lean();
    const donorMap = new Map(donors.map((d) => [d._id.toString(), d]));

    const volunteerStats = new Map();
    const donorStats = new Map();

    for (const c of claims) {
      const weight = c.confirmedBy === 'auto' ? 0.5 : 1;
      const items = c.donationId?.items || [];
      const rawMeals = c.lines.reduce((sum, l) => {
        const it = items.find((i) => i._id.toString() === l.itemId.toString());
        return sum + Math.round(l.qty * (it?.mealsPerUnit || 1));
      }, 0);
      const weightedMeals = Math.round(rawMeals * weight);

      const pickupMins =
        c.confirmedAt && c.claimedAt
          ? (new Date(c.confirmedAt).getTime() - new Date(c.claimedAt).getTime()) / 60000
          : null;

      if (c.claimantId) {
        const vid = c.claimantId._id.toString();
        const prev = volunteerStats.get(vid) || {
          user: c.claimantId,
          meals: 0,
          rescues: 0,
          minsTotal: 0,
          minsCount: 0
        };
        prev.meals += weightedMeals;
        prev.rescues += 1;
        if (pickupMins !== null) {
          prev.minsTotal += pickupMins;
          prev.minsCount += 1;
        }
        volunteerStats.set(vid, prev);
      }

      const did = c.donationId?.donorId?.toString();
      if (did && donorMap.has(did)) {
        const dUser = donorMap.get(did);
        const prev = donorStats.get(did) || { user: dUser, meals: 0, rescues: 0 };
        prev.meals += weightedMeals;
        prev.rescues += 1;
        donorStats.set(did, prev);
      }
    }

    const formatList = (map) =>
      [...map.values()]
        .filter((entry) => entry.user.showOnLeaderboard !== false)
        .map((entry) => {
          const avgMins = entry.minsCount ? Math.round(entry.minsTotal / entry.minsCount) : null;
          return {
            id: entry.user._id,
            displayName: entry.user.nickname || entry.user.orgName || entry.user.name,
            meals: entry.meals,
            rescues: entry.rescues,
            badges: computeBadgesForMetrics({ rescues: entry.rescues, meals: entry.meals, avgPickupMins: avgMins })
          };
        })
        .sort((a, b) => b.meals - a.meals)
        .slice(0, 20);

    res.json({
      period,
      volunteers: formatList(volunteerStats),
      donors: formatList(donorStats),
      savedBadgesCount
    });
  } catch (err) {
    next(err);
  }
});

router.get('/flow', cacheResponse(120, 'stats'), async (req, res, next) => {
  try {
    const period = req.query.period || 'month';
    const since =
      period === 'week'
        ? new Date(Date.now() - 7 * 24 * 3600_000)
        : period === 'month'
          ? new Date(Date.now() - 30 * 24 * 3600_000)
          : null;

    const filter = { status: 'picked_up' };
    if (since) filter.confirmedAt = { $gte: since };

    const claims = await Claim.find(filter)
      .select('donationId claimantId deliveredTo lines confirmedAt createdAt')
      .populate('donationId', 'donorId areaName publicLocation items')
      .populate('claimantId', 'orgName name baseLocation')
      .sort({ confirmedAt: -1 })
      .lean();

    const donorIds = [
      ...new Set(claims.map((c) => c.donationId?.donorId?.toString()).filter(Boolean))
    ];
    const claimIds = claims.map((c) => c._id);

    const [donors, dispatches] = await Promise.all([
      donorIds.length
        ? User.find({ _id: { $in: donorIds } }).select('name orgName').lean()
        : [],
      claimIds.length
        ? Dispatch.find({ claimId: { $in: claimIds } }).select('claimId volunteerName').lean()
        : []
    ]);

    const donorMap = new Map(donors.map((d) => [d._id.toString(), d]));
    const dispatchMap = new Map(
      dispatches.map((d) => [d.claimId?.toString(), d.volunteerName || ''])
    );

    const flows = claims
      .filter((c) => c.donationId?.publicLocation?.coordinates)
      .map((c) => {
        const fromCoords = c.donationId.publicLocation.coordinates; // [lng, lat]
        const rawTo =
          c.deliveredTo?.location?.coordinates ||
          c.claimantId?.baseLocation?.coordinates ||
          [74.298, 31.505];
        const toCoords = c.deliveredTo?.location?.coordinates
          ? rawTo
          : toPublicLocation(rawTo).coordinates;
        const donationItems = c.donationId.items || [];
        const lineDetails = (c.lines || []).map((l) => {
          const matched = donationItems.find(
            (it) => it._id?.toString() === l.itemId?.toString()
          );
          return {
            name: matched?.name || 'Surplus Meals',
            qty: l.qty,
            unit: matched?.unit || 'meals'
          };
        });
        const meals = (c.lines || []).reduce((s, l) => {
          const matched = donationItems.find(
            (it) => it._id?.toString() === l.itemId?.toString()
          );
          return s + Math.round(l.qty * (matched?.mealsPerUnit || 1));
        }, 0);
        const donorUser = donorMap.get(c.donationId.donorId?.toString());
        return {
          id: c._id,
          fromArea: c.donationId.areaName || 'Lahore',
          donorName: donorUser?.orgName || donorUser?.name || 'Partner Kitchen',
          from: [fromCoords[1], fromCoords[0]],
          toName: c.deliveredTo?.name || c.claimantId?.orgName || c.claimantId?.name || 'Verified Shelter',
          to: [toCoords[1], toCoords[0]],
          meals,
          items: lineDetails,
          riderName: dispatchMap.get(c._id.toString()) || '',
          confirmedAt: c.confirmedAt || c.createdAt || null
        };
      });

    res.json({ period, flows });
  } catch (err) {
    next(err);
  }
});

router.get('/heatmap', cacheResponse(120, 'stats'), async (req, res, next) => {
  try {
    const period = req.query.period || 'month';
    const measure = req.query.measure || 'giving';
    const since =
      period === 'week'
        ? new Date(Date.now() - 7 * 24 * 3600_000)
        : period === 'month'
          ? new Date(Date.now() - 30 * 24 * 3600_000)
          : null;

    const donationFilter = {};
    if (since) donationFilter.createdAt = { $gte: since };
    const claimFilter = { status: 'picked_up' };
    if (since) claimFilter.confirmedAt = { $gte: since };

    const [donations, claims] = await Promise.all([
      Donation.find(donationFilter).select('areaName publicLocation totalMealsEstimate').lean(),
      Claim.find(claimFilter).select('donationId lines').populate('donationId', 'areaName publicLocation').lean()
    ]);

    const areas = new Map();
    for (const d of donations) {
      const coords = d.publicLocation?.coordinates;
      if (!coords) continue;
      const key = d.areaName || 'Lahore';
      const entry = areas.get(key) || { areaName: key, lat: coords[1], lng: coords[0], giving: 0, receiving: 0 };
      entry.giving += d.totalMealsEstimate || 25;
      areas.set(key, entry);
    }

    for (const c of claims) {
      const key = c.donationId?.areaName;
      const coords = c.donationId?.publicLocation?.coordinates;
      if (!key || !coords) continue;
      const entry = areas.get(key) || { areaName: key, lat: coords[1], lng: coords[0], giving: 0, receiving: 0 };
      entry.receiving += c.lines.reduce((s, l) => s + l.qty, 0);
      areas.set(key, entry);
    }

    const points = [...areas.values()].map((a) => ({
      ...a,
      gap: Math.max(0, a.giving - a.receiving),
      intensity:
        measure === 'receiving'
          ? a.receiving
          : measure === 'gap'
            ? Math.max(0, a.giving - a.receiving)
            : a.giving
    }));

    res.json({ period, measure, points });
  } catch (err) {
    next(err);
  }
});

router.get('/impact', cacheResponse(60, 'stats'), async (_req, res, next) => {
  try {
    const [confirmedClaims, activeDonations, volunteersCount, donorsCount] = await Promise.all([
      Claim.find({ status: 'picked_up' }).select('donationId lines').populate('donationId', 'items').lean(),
      Donation.countDocuments({ status: { $in: ['available', 'partially_claimed'] } }),
      User.countDocuments({ role: 'volunteer', isVerified: true }),
      User.countDocuments({ role: 'donor' })
    ]);

    let mealsRescued = 0;
    for (const claim of confirmedClaims) {
      const items = claim.donationId?.items || [];
      for (const line of claim.lines) {
        const item = items.find((i) => i._id.toString() === line.itemId.toString());
        mealsRescued += Math.round(line.qty * (item?.mealsPerUnit || 1));
      }
    }

    res.json({
      mealsRescued,
      activeDonations,
      volunteers: volunteersCount,
      donors: donorsCount,
      kgDiverted: Math.round(mealsRescued * 0.45),
      co2SavedKg: Math.round(mealsRescued * 0.45 * 2.5)
    });
  } catch (err) {
    next(err);
  }
});

export default router;
