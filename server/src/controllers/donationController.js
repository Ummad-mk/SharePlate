import { Donation } from '../models/Donation.js';
import { Claim } from '../models/Claim.js';
import { Dispatch } from '../models/Dispatch.js';
import { Notification } from '../models/Notification.js';
import { AppError } from '../middleware/errorHandler.js';
import { toPublicLocation } from '../utils/geo.js';
import { recomputeDonationStatus } from '../services/statusService.js';
import { notifyNearbyVolunteers } from '../services/alertService.js';

function sanitizePublicDonation(donation) {
  const obj = donation.toObject ? donation.toObject() : { ...donation };
  delete obj.address;
  delete obj.location;
  return obj;
}

export async function listDonations(req, res, next) {
  try {
    const { lat, lng, radiusKm = 10, foodType, urgentOnly, q } = req.query;
    const filter = {
      status: { $in: ['available', 'partially_claimed'] }
    };

    if (foodType && foodType !== 'all') {
      filter['items.foodType'] = foodType;
    }

    if (urgentOnly === 'true') {
      const twoHoursFromNow = new Date(Date.now() + 2 * 60 * 60 * 1000);
      filter['items.bestBefore'] = { $lte: twoHoursFromNow, $gt: new Date() };
    }

    if (q && String(q).trim()) {
      const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ areaName: regex }, { 'items.name': regex }];
    }

    if (lat !== undefined && lng !== undefined) {
      const parsedLat = Number(lat);
      const parsedLng = Number(lng);
      const parsedRadius = Math.min(Number(radiusKm) || 10, 80);
      if (!Number.isNaN(parsedLat) && !Number.isNaN(parsedLng)) {
        filter.publicLocation = {
          $near: {
            $geometry: { type: 'Point', coordinates: [parsedLng, parsedLat] },
            $maxDistance: parsedRadius * 1000
          }
        };
      }
    }

    const donations = await Donation.find(filter)
      .select('-address -location')
      .populate('donorId', 'name orgName isVerified')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json({ donations: donations.map(sanitizePublicDonation) });
  } catch (err) {
    next(err);
  }
}

export async function getDonationById(req, res, next) {
  try {
    const donation = await Donation.findById(req.params.id).populate(
      'donorId',
      'name orgName isVerified phone'
    );
    if (!donation) {
      throw new AppError('Donation not found', 404, 'NOT_FOUND');
    }

    let canSeePrivate = false;
    if (req.user) {
      if (
        req.user.role === 'admin' ||
        donation.donorId?._id?.toString() === req.user._id.toString()
      ) {
        canSeePrivate = true;
      } else {
        const activeClaim = await Claim.findOne({
          donationId: donation._id,
          claimantId: req.user._id,
          status: { $in: ['claimed', 'collected', 'picked_up'] }
        });
        if (activeClaim) canSeePrivate = true;
      }
    }

    res.json({
      donation: canSeePrivate ? donation.toObject() : sanitizePublicDonation(donation),
      hasPrivateAccess: canSeePrivate
    });
  } catch (err) {
    next(err);
  }
}

export async function createDonation(req, res, next) {
  try {
    const {
      address,
      areaName,
      location,
      pickupWindowStart,
      pickupWindowEnd,
      allowPartial,
      minPortion,
      isWeddingSurplus,
      media = [],
      items
    } = req.body;

    const formattedItems = items.map((item) => ({
      ...item,
      remainingQty: item.totalQty,
      status: 'available'
    }));

    const totalMealsEstimate = formattedItems.reduce(
      (sum, item) => sum + Math.round(item.totalQty * (item.mealsPerUnit || 1)),
      0
    );

    const donation = await Donation.create({
      donorId: req.user._id,
      address,
      areaName,
      location,
      publicLocation: toPublicLocation(location.coordinates),
      pickupWindowStart: new Date(pickupWindowStart),
      pickupWindowEnd: new Date(pickupWindowEnd),
      allowPartial,
      minPortion,
      isWeddingSurplus,
      media,
      totalMealsEstimate,
      items: formattedItems
    });

    const io = req.app.get('io');
    if (io) {
      io.to('browse').emit('donation:new', sanitizePublicDonation(donation));
    }

    try {
      await notifyNearbyVolunteers(donation, io);
    } catch (err) {
      console.error('[alerts] failed to notify volunteers:', err.message);
    }

    res.status(201).json({ donation: donation.toObject() });
  } catch (err) {
    next(err);
  }
}

export async function updateDonation(req, res, next) {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      throw new AppError('Donation not found', 404, 'NOT_FOUND');
    }
    if (donation.donorId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('Not allowed to edit this donation', 403, 'FORBIDDEN');
    }

    const existingClaims = await Claim.countDocuments({ donationId: donation._id });
    if (existingClaims > 0) {
      throw new AppError('Cannot edit donation after claims exist', 409, 'HAS_CLAIMS');
    }

    const allowedFields = [
      'address',
      'areaName',
      'location',
      'pickupWindowStart',
      'pickupWindowEnd',
      'allowPartial',
      'minPortion',
      'isWeddingSurplus'
    ];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        donation[field] = req.body[field];
      }
    }
    if (req.body.items !== undefined) {
      donation.items = req.body.items.map((item) => ({
        ...item,
        remainingQty: item.totalQty,
        status: 'available'
      }));
      donation.totalMealsEstimate = donation.items.reduce(
        (sum, item) => sum + Math.round(item.totalQty * (item.mealsPerUnit || 1)),
        0
      );
    }
    if (req.body.location?.coordinates) {
      donation.publicLocation = toPublicLocation(req.body.location.coordinates);
    }
    await recomputeDonationStatus(donation);

    const io = req.app.get('io');
    if (io) {
      io.to('browse').emit('donation:updated', sanitizePublicDonation(donation));
    }

    res.json({ donation: donation.toObject() });
  } catch (err) {
    next(err);
  }
}

export async function cancelDonation(req, res, next) {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) {
      throw new AppError('Donation not found', 404, 'NOT_FOUND');
    }
    if (donation.donorId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new AppError('Not allowed to cancel this donation', 403, 'FORBIDDEN');
    }

    const prevStatus = donation.status;
    donation.status = 'cancelled';
    donation.cancelledAt = new Date();
    await donation.save();

    let activeClaims;
    try {
      activeClaims = await Claim.find({
        donationId: donation._id,
        status: { $in: ['claimed', 'collected'] }
      });
      await Claim.updateMany(
        { donationId: donation._id, status: { $in: ['claimed', 'collected'] } },
        { $set: { status: 'cancelled' } }
      );
      await Dispatch.updateMany(
        { donationId: donation._id, status: { $in: ['open', 'assigned', 'en_route'] } },
        { $set: { status: 'cancelled' } }
      );
    } catch (claimErr) {
      donation.status = prevStatus;
      donation.cancelledAt = null;
      await donation.save().catch(() => {});
      throw claimErr;
    }

    const io = req.app.get('io');
    for (const claim of activeClaims) {
      claim.status = 'cancelled';
      const notif = await Notification.create({
        userId: claim.claimantId,
        type: 'donation_cancelled',
        title: 'Donation Cancelled',
        message: `A donation in ${donation.areaName} was cancelled by the donor.`,
        link: '/receiver/claims'
      });

      if (io) {
        const safeClaim = claim.toObject();
        delete safeClaim.pickupCode;
        io.to(`user:${claim.claimantId}`).emit('notification:new', notif);
        io.to(`claim:${claim._id}`).emit('claim:updated', safeClaim);
      }
    }

    if (io) {
      io.to('browse').emit('donation:removed', { donationId: donation._id.toString() });
    }

    res.json({ donation: donation.toObject() });
  } catch (err) {
    next(err);
  }
}

export async function listMyDonations(req, res, next) {
  try {
    const donations = await Donation.find({ donorId: req.user._id }).sort({ createdAt: -1 }).lean();
    const donationIds = donations.map((d) => d._id);
    const claims = await Claim.find({ donationId: { $in: donationIds } })
      .select('-pickupCode')
      .populate('claimantId', 'name orgName phone isVerified')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ donations, claims });
  } catch (err) {
    next(err);
  }
}
