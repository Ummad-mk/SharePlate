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

  // --- Add Meals Received (picked_up) & Unclaimed Gap entries across Lahore neighborhoods ---
  // Populates Heatmap (Surplus posted / Meals received / Unclaimed gap) and Flow Map.
  const { Claim } = await import('../models/Claim.js');
  const ngo = await User.findOne({ email: 'ngo.verified@demo.shareplate.local' }).lean();
  const restDonor = donorByEmail.get('restaurant@demo.shareplate.local');
  const homeDonor = donorByEmail.get('household@demo.shareplate.local');
  const d = (n) => new Date(Date.now() + n * 24 * 3600 * 1000);

  const heatmapEntries = [
    // Received / Completed (green on Meals received)
    {
      donor: restDonor,
      areaName: 'DHA Phase 5',
      address: 'Commercial Area, DHA Phase 5, Lahore (Demo)',
      coords: [74.41, 31.47],
      status: 'completed',
      itemName: 'DHA Banquet Biryani & Kebab Packs (Demo)',
      foodType: 'cooked',
      unit: 'meals',
      qty: 45,
      photoUrl:
        'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
      daysAgo: 2,
      claimCode: '8101'
    },
    {
      donor: homeDonor,
      areaName: 'Johar Town',
      address: 'Block G, Johar Town, Lahore (Demo)',
      coords: [74.2728, 31.4697],
      status: 'completed',
      itemName: 'Johar Town Family Dal & Roti Meals (Demo)',
      foodType: 'cooked',
      unit: 'meals',
      qty: 30,
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/b/b1/Dal_Fry_Recipe_In_Dhaba_Style_From_Indian_Cuisine_By_Sonia_Goyal.jpg',
      daysAgo: 1,
      claimCode: '8102'
    },
    {
      donor: restDonor,
      areaName: 'Anarkali',
      address: 'Food Street, Anarkali Bazaar, Lahore (Demo)',
      coords: [74.314, 31.569],
      status: 'completed',
      itemName: 'Anarkali Samosa & Bread Rescue Packs (Demo)',
      foodType: 'bakery',
      unit: 'packs',
      qty: 25,
      photoUrl:
        'https://images.unsplash.com/photo-1601050690294-397f3c324515?auto=format&fit=crop&w=800&q=80',
      daysAgo: 3,
      claimCode: '8103'
    },
    // Unclaimed Gap (orange/red on Unclaimed gap)
    {
      donor: restDonor,
      areaName: 'Bahria Town',
      address: 'Sector C, Bahria Town, Lahore (Demo)',
      coords: [74.185, 31.365],
      status: 'expired',
      itemName: 'Unclaimed Event Buffet Trays — Bahria (Demo)',
      foodType: 'cooked',
      unit: 'meals',
      qty: 40,
      photoUrl:
        'https://images.unsplash.com/photo-1742599361498-79824d24e355?auto=format&fit=crop&w=800&q=80',
      daysAgo: 4
    },
    {
      donor: homeDonor,
      areaName: 'Shadman',
      address: 'Main Boulevard, Shadman, Lahore (Demo)',
      coords: [74.326, 31.542],
      status: 'expired',
      itemName: 'Unclaimed Bakery & Roll Boxes — Shadman (Demo)',
      foodType: 'bakery',
      unit: 'packs',
      qty: 28,
      photoUrl:
        'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
      daysAgo: 3
    },
    {
      donor: restDonor,
      areaName: 'Iqbal Town',
      address: 'Moon Market, Allama Iqbal Town, Lahore (Demo)',
      coords: [74.286, 31.512],
      status: 'available',
      itemName: 'Iqbal Town Fresh Produce & Salad Crates (Demo)',
      foodType: 'fruit_veg',
      unit: 'packs',
      qty: 35,
      photoUrl:
        'https://images.unsplash.com/photo-1557844352-761f2565b576?auto=format&fit=crop&w=800&q=80',
      hoursSafe: 12
    }
  ];

  let addedHeatmap = 0;
  for (const entry of heatmapEntries) {
    if (!entry.donor) continue;
    const exists = await Donation.exists({ 'items.name': entry.itemName });
    if (exists) {
      console.log(`[addDemoItems] Already exists, skipping: ${entry.itemName}`);
      continue;
    }

    const isReceived = entry.status === 'completed';
    const isExpired = entry.status === 'expired';
    const start = isReceived || isExpired ? d(-entry.daysAgo) : h(0);
    const end =
      isReceived || isExpired
        ? new Date(start.getTime() + 4 * 3600 * 1000)
        : h(entry.hoursSafe || 12);
    const bestBefore = isExpired
      ? new Date(start.getTime() + 5 * 3600 * 1000)
      : isReceived
        ? new Date(start.getTime() + 5 * 3600 * 1000)
        : h(entry.hoursSafe || 12);

    const doc = await Donation.create({
      donorId: entry.donor._id,
      address: entry.address,
      areaName: entry.areaName,
      location: { type: 'Point', coordinates: entry.coords },
      publicLocation: toPublicLocation(entry.coords),
      pickupWindowStart: start,
      pickupWindowEnd: end,
      allowPartial: true,
      minPortion: 5,
      status: entry.status,
      totalMealsEstimate: entry.qty,
      createdAt: start,
      items: [
        {
          name: entry.itemName,
          foodType: entry.foodType,
          unit: entry.unit,
          mealsPerUnit: 1,
          totalQty: entry.qty,
          remainingQty: isReceived ? 0 : entry.qty,
          bestBefore,
          photoUrl: entry.photoUrl,
          note: `Demo ${isReceived ? 'received' : 'unclaimed'} record for ${entry.areaName}`,
          safetyChecks: SAFETY_OK,
          status: isReceived ? 'fully_claimed' : isExpired ? 'expired' : 'available'
        }
      ]
    });

    if (isReceived && ngo) {
      await Claim.create({
        donationId: doc._id,
        claimantId: ngo._id,
        lines: [{ itemId: doc.items[0]._id, qty: entry.qty }],
        status: 'picked_up',
        pickupCode: entry.claimCode,
        claimedAt: start,
        expiresAt: end,
        collectedAt: new Date(start.getTime() + 20 * 60 * 1000),
        confirmedAt: new Date(start.getTime() + 28 * 60 * 1000),
        confirmedBy: 'donor',
        deliveredTo: {
          name: ngo.orgName,
          location: { type: 'Point', coordinates: [74.2728, 31.4697] }
        }
      });
    }

    addedHeatmap += 1;
    console.log(`[addDemoItems] Added ${entry.status}: ${entry.itemName} (${entry.areaName})`);
  }

  console.log(
    `[addDemoItems] Done. Inserted ${inserted} safe-10h+ item(s) and ${addedHeatmap} received/unclaimed heatmap record(s). No existing records were deleted.`
  );
  process.exit(0);
}

run().catch((err) => {
  console.error('[addDemoItems] Failed:', err.message || err);
  process.exit(1);
});
