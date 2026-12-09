import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Donation } from '../models/Donation.js';
import { Claim } from '../models/Claim.js';
import { toPublicLocation } from '../utils/geo.js';

async function seed() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Donation.deleteMany({}), Claim.deleteMany({})]);

  const pw = await bcrypt.hash('Demo@1234', 10);

  const admin = await User.create({
    name: 'Zainab Siddiqui',
    email: 'admin@shareplate.pk',
    passwordHash: pw,
    role: 'admin',
    orgName: 'SharePlate Lahore Operations',
    isVerified: true
  });

  const donors = await User.insertMany([
    { name: 'Chef Usman Tariq', email: 'nishat@shareplate.pk', passwordHash: pw, role: 'donor', orgName: 'Nishat Banquet & Royal Hall', isVerified: true },
    { name: 'Bilal Ahmad', email: 'jalalsons@shareplate.pk', passwordHash: pw, role: 'donor', orgName: 'Jalal Sons Bakery Model Town', isVerified: true },
    { name: 'Ayesha Khan', email: 'liberty@shareplate.pk', passwordHash: pw, role: 'donor', orgName: 'Spice Bazaar Liberty', isVerified: true },
    { name: 'Tariq Mahmood', email: 'dha@shareplate.pk', passwordHash: pw, role: 'donor', orgName: 'DHA Phase 5 Marquee', isVerified: true }
  ]);

  const volunteers = await User.insertMany([
    { name: 'Fatima Begum', email: 'edhi@shareplate.pk', passwordHash: pw, role: 'volunteer', orgName: 'Edhi Foundation Shelter Home', isVerified: true, baseLocation: { type: 'Point', coordinates: [74.298, 31.505] }, radiusKm: 10 },
    { name: 'Hamza Malik', email: 'hamza@shareplate.pk', passwordHash: pw, role: 'volunteer', orgName: 'Swift Wheels Lahore', isVerified: true, baseLocation: { type: 'Point', coordinates: [74.342, 31.512] }, radiusKm: 8 },
    { name: 'Sana Raza', email: 'saylani@shareplate.pk', passwordHash: pw, role: 'volunteer', orgName: 'Saylani Welfare Trust', isVerified: true, baseLocation: { type: 'Point', coordinates: [74.335, 31.482] }, radiusKm: 10 },
    { name: 'Omar Farooq', email: 'pending@shareplate.pk', passwordHash: pw, role: 'volunteer', orgName: 'New Hope Community Kitchen', isVerified: false, baseLocation: { type: 'Point', coordinates: [74.37, 31.53] }, radiusKm: 5 }
  ]);

  const now = Date.now();
  const in3h = new Date(now + 3 * 3600 * 1000);
  const in5h = new Date(now + 5 * 3600 * 1000);

  const donations = await Donation.insertMany([
    {
      donorId: donors[0]._id,
      address: 'MM Alam Road, Block C2, Gulberg III, Lahore',
      areaName: 'Gulberg III',
      location: { type: 'Point', coordinates: [74.3512, 31.5135] },
      publicLocation: toPublicLocation([74.3512, 31.5135]),
      pickupWindowStart: new Date(now),
      pickupWindowEnd: in5h,
      allowPartial: true,
      minPortion: 10,
      isWeddingSurplus: true,
      totalMealsEstimate: 120,
      items: [
        {
          name: 'Chicken Dum Biryani Trays',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 80,
          remainingQty: 80,
          bestBefore: in3h,
          photoUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
          safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
        },
        {
          name: 'Assorted Naan & Raita Packs',
          foodType: 'bakery',
          unit: 'packs',
          mealsPerUnit: 1,
          totalQty: 40,
          remainingQty: 40,
          bestBefore: in3h,
          photoUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
          safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
        }
      ]
    },
    {
      donorId: donors[1]._id,
      address: 'C-Block Market, Model Town, Lahore',
      areaName: 'Model Town',
      location: { type: 'Point', coordinates: [74.324, 31.483] },
      publicLocation: toPublicLocation([74.324, 31.483]),
      pickupWindowStart: new Date(now),
      pickupWindowEnd: in5h,
      allowPartial: true,
      minPortion: 5,
      totalMealsEstimate: 45,
      items: [
        {
          name: 'Fresh Sourdough & Croissant Boxes',
          foodType: 'bakery',
          unit: 'packs',
          mealsPerUnit: 1,
          totalQty: 45,
          remainingQty: 45,
          bestBefore: in5h,
          photoUrl: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
          safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
        }
      ]
    }
  ]);

  console.log(`[seed] Created admin (${admin.email}), ${donors.length} donors, ${volunteers.length} volunteers, ${donations.length} multi-item donations.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
