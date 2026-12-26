import { Router } from 'express';
import { User } from '../models/User.js';
import { Donation } from '../models/Donation.js';
import { Claim } from '../models/Claim.js';
import { Dispatch } from '../models/Dispatch.js';
import { Report } from '../models/Report.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AppError } from '../middleware/errorHandler.js';
import { validate } from '../middleware/validate.js';
import { updateReportSchema, verifyUserSchema } from '../validators/schemas.js';
import { logSecurityEvent } from '../utils/auditLog.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id/verify', validate(verifyUserSchema), async (req, res, next) => {
  try {
    const { isVerified } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isVerified } },
      { returnDocument: 'after', runValidators: true }
    ).select('-passwordHash');
    if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
    logSecurityEvent('admin.user_verify', req, { targetUserId: user._id.toString(), isVerified });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.delete('/donations/:id', async (req, res, next) => {
  try {
    const donation = await Donation.findByIdAndDelete(req.params.id);
    if (!donation) throw new AppError('Donation not found', 404, 'NOT_FOUND');
    const claims = await Claim.find({ donationId: donation._id }).select('_id').lean();
    const claimIds = claims.map((c) => c._id);
    await Promise.all([
      Claim.deleteMany({ donationId: donation._id }),
      Dispatch.deleteMany({ donationId: donation._id }),
      claimIds.length ? Report.deleteMany({ claimId: { $in: claimIds } }) : Promise.resolve()
    ]);

    const io = req.app.get('io');
    if (io) io.to('browse').emit('donation:removed', { donationId: donation._id.toString() });
    logSecurityEvent('admin.donation_delete', req, { donationId: donation._id.toString() });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/reports', async (_req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('reporterId', 'name email role')
      .populate('claimId')
      .sort({ createdAt: -1 });
    res.json({ reports });
  } catch (err) {
    next(err);
  }
});

router.patch('/reports/:id', validate(updateReportSchema), async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { $set: { status, adminNote } },
      { returnDocument: 'after', runValidators: true }
    );
    if (!report) throw new AppError('Report not found', 404, 'NOT_FOUND');
    logSecurityEvent('admin.report_update', req, { reportId: report._id.toString(), status });
    res.json({ report });
  } catch (err) {
    next(err);
  }
});

router.get('/stats', async (_req, res, next) => {
  try {
    const [usersCount, pendingVerifications, donationsCount, openReports] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'volunteer', isVerified: false }),
      Donation.countDocuments(),
      Report.countDocuments({ status: 'open' })
    ]);
    res.json({ usersCount, pendingVerifications, donationsCount, openReports });
  } catch (err) {
    next(err);
  }
});

export default router;
