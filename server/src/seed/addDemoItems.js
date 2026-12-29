import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Donation } from '../models/Donation.js';
import { toPublicLocation } from '../utils/geo.js';

const SAFETY_OK = {
  cooked: true,
  covered: true,
  storedProperly: true,
  noLeftoversFromPlates: true
};

const h = (n) => new Date(Date.now() + n * 3600 * 1000);

const NEW_ITEMS = [
  {
    donorEmail: 'restaurant@demo.shareplate.local',
    coords: [74.353, 31.515],
    address: 'MM Alam Road, Block C2, Gulberg III, Lahore (Demo)',
    areaName: 'Gulberg III',
    hours: 12,
    minPortion: 5,
    item: {
      name: 'Whole-Wheat Roti & Naan Packs',
      foodType: 'bakery',
      unit: 'packs',
      mealsPerUnit: 1,
      totalQty: 30,
      remainingQty: 30,
      photoUrl:
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
      note: 'Demo listing — sealed dry bakery packs safe for 12 hours',
      safetyChecks: SAFETY_OK,
      status: 'available'
    }
  },
  {
    donorEmail: 'restaurant@demo.shareplate.local',
    coords: [74.346, 31.511],
    address: 'MM Alam Road, Block C2, Gulberg III, Lahore (Demo)',
    areaName: 'Liberty Market',
    hours: 14,
    minPortion: 4,
    item: {
      name: 'Sealed Croissant & Pastry Boxes',
      foodType: 'bakery',
      unit: 'packs',
      mealsPerUnit: 1,
      totalQty: 24,
      remainingQty: 24,
      photoUrl:
        'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
      note: 'Demo listing — fresh boxed bakery items safe for 14 hours',
      safetyChecks: SAFETY_OK,
      status: 'available'
    }
  },
  {
    donorEmail: 'household@demo.shareplate.local',
    coords: [74.326, 31.485],
    address: 'Block C, Model Town, Lahore (Demo)',
    areaName: 'Model Town',
    hours: 11,
    minPortion: 2,
    item: {
      name: 'Chilled Salad & Chickpea Bowls',
      foodType: 'fruit_veg',
      unit: 'meals',
      mealsPerUnit: 1,
      totalQty: 16,
      remainingQty: 16,
      photoUrl:
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
      note: 'Demo listing — refrigerated meal bowls safe for 11 hours',
      safetyChecks: SAFETY_OK,
      status: 'available'
    }
  },
  {
    donorEmail: 'restaurant@demo.shareplate.local',
    coords: [74.355, 31.514],
    address: 'MM Alam Road, Block C2, Gulberg III, Lahore (Demo)',
    areaName: 'Gulberg III',
    hours: 12,
    minPortion: 5,
    item: {
      name: 'Sealed Tomato Penne Pasta Boxes',
      foodType: 'cooked',
      unit: 'meals',
      mealsPerUnit: 1,
      totalQty: 20,
      remainingQty: 20,
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/c/cd/Penne_Arrabbiata.jpg',
      note: 'Demo listing — chilled sealed meal boxes safe for 12 hours',
      safetyChecks: SAFETY_OK,
      status: 'available'
    }
  }
];

async function run() {
  await connectDB();

  const donors = await User.find({
    email: { $in: ['restaurant@demo.shareplate.local', 'household@demo.shareplate.local'] }
  }).lean();
  const donorByEmail = new Map(donors.map((d) => [d.email, d]));

  if (!donorByEmail.size) {
    throw new Error('Demo donors not found in target DB. Check MONGODB_URI.');
  }

  let inserted = 0;
  for (const entry of NEW_ITEMS) {
    const donor = donorByEmail.get(entry.donorEmail);
    if (!donor) {
      console.warn(`[addDemoItems] Skipping "${entry.item.name}" — donor ${entry.donorEmail} not found.`);
      continue;
    }

    const exists = await Donation.exists({ 'items.name': entry.item.name });
    if (exists) {
      console.log(`[addDemoItems] Already exists, skipping: ${entry.item.name}`);
      continue;
    }

    await Donation.create({
      donorId: donor._id,
      address: entry.address,
      areaName: entry.areaName,
      location: { type: 'Point', coordinates: entry.coords },
      publicLocation: toPublicLocation(entry.coords),
      pickupWindowStart: h(0),
      pickupWindowEnd: h(entry.hours),
      allowPartial: true,
      minPortion: entry.minPortion,
      status: 'available',
      totalMealsEstimate: entry.item.totalQty,
      items: [{ ...entry.item, bestBefore: h(entry.hours) }]
    });
    inserted += 1;
    console.log(`[addDemoItems] Added: ${entry.item.name} (safe ${entry.hours}h)`);
  }

  // Also bump existing Fresh Seasonal Vegetable Basket to 12h safe window
  const vegRes = await Donation.updateOne(
    { 'items.name': 'Fresh Seasonal Vegetable Basket' },
    { $set: { pickupWindowEnd: h(12), 'items.$.bestBefore': h(12) } }
  );
  if (vegRes.modifiedCount) {
    console.log('[addDemoItems] Updated Fresh Seasonal Vegetable Basket expiry to 12h.');
  }

  // Fix Homemade Red Lentil Dal photo (replace taco photo with real dal fry photo)
  const dalRes = await Donation.updateMany(
    { 'items.name': { $in: ['Homemade Red Lentil Dal', 'Evening Dal & Rice Tiffin Boxes'] } },
    {
      $set: {
        'items.$.photoUrl':
          'https://upload.wikimedia.org/wikipedia/commons/b/b1/Dal_Fry_Recipe_In_Dhaba_Style_From_Indian_Cuisine_By_Sonia_Goyal.jpg'
      }
    }
  );
  if (dalRes.modifiedCount) {
    console.log(`[addDemoItems] Fixed dal photo on ${dalRes.modifiedCount} donation(s).`);
  }

  // Fix Penne Pasta photo (replace broken Unsplash URL with real Wikimedia Commons photo)
  const pastaRes = await Donation.updateMany(
    { 'items.name': { $in: ['Sealed Tomato Penne Pasta Boxes', 'Tomato Penne Pasta Trays'] } },
    {
      $set: {
        'items.$.photoUrl':
          'https://upload.wikimedia.org/wikipedia/commons/c/cd/Penne_Arrabbiata.jpg'
      }
    }
  );
  if (pastaRes.modifiedCount) {
    console.log(`[addDemoItems] Fixed pasta photo on ${pastaRes.modifiedCount} donation(s).`);
  }

  console.log(`[addDemoItems] Done. Inserted ${inserted} new donation(s). No existing records were deleted.`);
  process.exit(0);
}

run().catch((err) => {
  console.error('[addDemoItems] Failed:', err.message || err);
  process.exit(1);
});
