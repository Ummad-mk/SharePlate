import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Donation } from '../models/Donation.js';
import { Claim } from '../models/Claim.js';
import { Dispatch } from '../models/Dispatch.js';
import { Notification } from '../models/Notification.js';
import { Report } from '../models/Report.js';
import { Badge } from '../models/Badge.js';
import { toPublicLocation } from '../utils/geo.js';

const ALLOW_STAGING = process.argv.includes('--allow-staging');

function assertSafeTargetDatabase() {
  const uri = String(env.mongoUri || '').toLowerCase();

  if (env.nodeEnv === 'production') {
    throw new Error('Refusing to seed when NODE_ENV=production.');
  }
  if (uri.includes('shareplate.online')) {
    throw new Error('Refusing to seed a production shareplate.online database.');
  }

  const isLocal =
    uri.includes('127.0.0.1') || uri.includes('localhost') || uri.includes('[::1]');
  if (!isLocal && !ALLOW_STAGING) {
    throw new Error(
      'Refusing to seed a non-local database. Point MONGODB_URI to localhost or pass --allow-staging for a dedicated staging DB.'
    );
  }
}

// Real food photographs sourced from Unsplash (free license, no AI-generated images).
const FOOD_PHOTOS = {
  biryani:
    'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  naanBread:
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
  croissants:
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
  saladBowl:
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  lentilDal:
    'https://upload.wikimedia.org/wikipedia/commons/b/b1/Dal_Fry_Recipe_In_Dhaba_Style_From_Indian_Cuisine_By_Sonia_Goyal.jpg',
  samosa:
    'https://images.unsplash.com/photo-1601050690294-397f3c324515?auto=format&fit=crop&w=800&q=80',
  pasta:
    'https://images.unsplash.com/photo-1621996346565-e3d5d6281298?auto=format&fit=crop&w=800&q=80',
  vegetables:
    'https://images.unsplash.com/photo-1557844352-761f2565b576?auto=format&fit=crop&w=800&q=80',
  curry:
    'https://images.unsplash.com/photo-1742599361498-79824d24e355?auto=format&fit=crop&w=800&q=80',
  sandwiches:
    'https://images.unsplash.com/photo-1779635593707-cee27626a1e9?auto=format&fit=crop&w=800&q=80'
};

const SAFETY_OK = {
  cooked: true,
  covered: true,
  storedProperly: true,
  noLeftoversFromPlates: true
};

const quietPrefs = {
  foodTypes: [],
  minQty: 0,
  quietHours: { start: '', end: '' },
  emailAlerts: false
};

async function seed() {
  assertSafeTargetDatabase();
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Donation.deleteMany({}),
    Claim.deleteMany({}),
    Dispatch.deleteMany({}),
    Notification.deleteMany({}),
    Report.deleteMany({}),
    Badge.deleteMany({})
  ]);

  const pw = await bcrypt.hash('Demo@1234', 10);

  // --- Users (all avatars intentionally empty so UI shows first letter of first name) ---
  const admin = await User.create({
    name: 'Zainab Siddiqui',
    email: 'admin@demo.shareplate.local',
    passwordHash: pw,
    role: 'admin',
    accountType: 'admin',
    phone: '+92-300-0000001',
    orgName: 'SharePlate Operations (Demo)',
    avatar: '',
    isVerified: true,
    emailVerified: true,
    pushEnabled: false,
    preferences: quietPrefs,
    showOnLeaderboard: false
  });

  const [restaurantDonor, householdDonor] = await User.insertMany([
    {
      name: 'Tariq Mahmood',
      email: 'restaurant@demo.shareplate.local',
      passwordHash: pw,
      role: 'donor',
      accountType: 'donor',
      phone: '+92-300-0000101',
      orgName: 'Dastarkhwan Kitchen & Grill (Demo Restaurant)',
      avatar: '',
      isVerified: true,
      emailVerified: true,
      pushEnabled: false,
      preferences: quietPrefs,
      baseLocation: { type: 'Point', coordinates: [74.3512, 31.5135] },
      radiusKm: 10
    },
    {
      name: 'Ayesha Khan',
      email: 'household@demo.shareplate.local',
      passwordHash: pw,
      role: 'donor',
      accountType: 'donor',
      phone: '+92-300-0000102',
      orgName: 'Khan Family Kitchen (Demo Household)',
      avatar: '',
      isVerified: true,
      emailVerified: true,
      pushEnabled: false,
      preferences: quietPrefs,
      baseLocation: { type: 'Point', coordinates: [74.324, 31.483] },
      radiusKm: 8
    }
  ]);

  const [ngoVerified, ngoPending] = await User.insertMany([
    {
      name: 'Fatima Begum',
      email: 'ngo.verified@demo.shareplate.local',
      passwordHash: pw,
      role: 'volunteer',
      accountType: 'receiver',
      phone: '+92-300-0000201',
      orgName: 'Aashiana Relief Shelter (Demo NGO)',
      avatar: '',
      isVerified: true,
      emailVerified: true,
      pushEnabled: false,
      preferences: quietPrefs,
      baseLocation: { type: 'Point', coordinates: [74.2728, 31.4697] },
      radiusKm: 12
    },
    {
      name: 'Omar Farooq',
      email: 'ngo.pending@demo.shareplate.local',
      passwordHash: pw,
      role: 'volunteer',
      accountType: 'receiver',
      phone: '+92-300-0000202',
      orgName: 'Umeed Community Kitchen (Demo NGO)',
      avatar: '',
      isVerified: false,
      emailVerified: true,
      pushEnabled: false,
      preferences: quietPrefs,
      baseLocation: { type: 'Point', coordinates: [74.41, 31.47] },
      radiusKm: 8
    }
  ]);

  const [rider1, rider2] = await User.insertMany([
    {
      name: 'Hamza Malik',
      email: 'rider1@demo.shareplate.local',
      passwordHash: pw,
      role: 'volunteer',
      accountType: 'volunteer',
      phone: '+92-300-0000301',
      orgName: 'Swift Wheels Demo Rider',
      avatar: '',
      isVerified: true,
      emailVerified: true,
      pushEnabled: false,
      preferences: quietPrefs,
      baseLocation: { type: 'Point', coordinates: [74.342, 31.512] },
      radiusKm: 10
    },
    {
      name: 'Sana Raza',
      email: 'rider2@demo.shareplate.local',
      passwordHash: pw,
      role: 'volunteer',
      accountType: 'volunteer',
      phone: '+92-300-0000302',
      orgName: 'Lahore Care Courier (Demo)',
      avatar: '',
      isVerified: true,
      emailVerified: true,
      pushEnabled: false,
      preferences: quietPrefs,
      baseLocation: { type: 'Point', coordinates: [74.321, 31.495] },
      radiusKm: 10
    }
  ]);

  // --- Timestamps ---
  const now = Date.now();
  const h = (n) => new Date(now + n * 3600 * 1000);
  const d = (n) => new Date(now + n * 24 * 3600 * 1000);

  const restCoords = [74.3512, 31.5135];
  const restAddr = 'MM Alam Road, Block C2, Gulberg III, Lahore (Demo)';
  const homeCoords = [74.324, 31.483];
  const homeAddr = 'Block C, Model Town, Lahore (Demo)';

  const makeDonation = ({
    donor,
    coords,
    address,
    areaName,
    status,
    pickupStart,
    pickupEnd,
    allowPartial = true,
    minPortion = 1,
    isWeddingSurplus = false,
    createdAt,
    items
  }) => {
    const totalMealsEstimate = items.reduce(
      (sum, item) => sum + Math.round(item.totalQty * (item.mealsPerUnit || 1)),
      0
    );
    return {
      donorId: donor._id,
      address,
      areaName,
      location: { type: 'Point', coordinates: coords },
      publicLocation: toPublicLocation(coords),
      pickupWindowStart: pickupStart,
      pickupWindowEnd: pickupEnd,
      allowPartial,
      minPortion,
      status,
      totalMealsEstimate,
      isWeddingSurplus,
      createdAt,
      items
    };
  };

  // --- 12 Food Donations covering available, partially_claimed, fully_claimed, completed, expired ---
  const donations = await Donation.insertMany([
    // 1. Available (Restaurant, multi-item)
    makeDonation({
      donor: restaurantDonor,
      coords: restCoords,
      address: restAddr,
      areaName: 'Gulberg III',
      status: 'available',
      pickupStart: h(0),
      pickupEnd: h(5),
      minPortion: 5,
      isWeddingSurplus: true,
      createdAt: h(-1),
      items: [
        {
          name: 'Chicken Dum Biryani Trays',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 40,
          remainingQty: 40,
          bestBefore: h(4),
          photoUrl: FOOD_PHOTOS.biryani,
          note: 'Demo listing — freshly packed in sealed foil trays',
          safetyChecks: SAFETY_OK,
          status: 'available'
        },
        {
          name: 'Assorted Naan & Raita Packs',
          foodType: 'bakery',
          unit: 'packs',
          mealsPerUnit: 1,
          totalQty: 20,
          remainingQty: 20,
          bestBefore: h(4),
          photoUrl: FOOD_PHOTOS.naanBread,
          note: 'Demo listing — wrapped in food-safe paper',
          safetyChecks: SAFETY_OK,
          status: 'available'
        }
      ]
    }),
    // 2. Available (Restaurant)
    makeDonation({
      donor: restaurantDonor,
      coords: [74.348, 31.512],
      address: restAddr,
      areaName: 'Liberty Market',
      status: 'available',
      pickupStart: h(0),
      pickupEnd: h(4),
      minPortion: 5,
      createdAt: h(-1),
      items: [
        {
          name: 'Chicken Karahi Handi Bowls',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 30,
          remainingQty: 30,
          bestBefore: h(4),
          photoUrl: FOOD_PHOTOS.curry,
          note: 'Demo listing — hot curry bowls ready for pickup',
          safetyChecks: SAFETY_OK,
          status: 'available'
        }
      ]
    }),
    // 3. Available (Household)
    makeDonation({
      donor: householdDonor,
      coords: homeCoords,
      address: homeAddr,
      areaName: 'Model Town',
      status: 'available',
      pickupStart: h(0),
      pickupEnd: h(3),
      minPortion: 2,
      createdAt: h(-2),
      items: [
        {
          name: 'Homemade Red Lentil Dal',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 12,
          remainingQty: 12,
          bestBefore: h(3),
          photoUrl: FOOD_PHOTOS.lentilDal,
          note: 'Demo listing — freshly cooked family batch',
          safetyChecks: SAFETY_OK,
          status: 'available'
        }
      ]
    }),
    // 4. Available (Household)
    makeDonation({
      donor: householdDonor,
      coords: [74.321, 31.488],
      address: homeAddr,
      areaName: 'Model Town',
      status: 'available',
      pickupStart: h(0),
      pickupEnd: h(12),
      minPortion: 2,
      createdAt: h(-2),
      items: [
        {
          name: 'Fresh Seasonal Vegetable Basket',
          foodType: 'fruit_veg',
          unit: 'packs',
          mealsPerUnit: 1,
          totalQty: 10,
          remainingQty: 10,
          bestBefore: h(12),
          photoUrl: FOOD_PHOTOS.vegetables,
          note: 'Demo listing — washed and packed surplus produce',
          safetyChecks: SAFETY_OK,
          status: 'available'
        }
      ]
    }),
    // 5. Partially claimed (Restaurant -> open dispatch available for volunteers)
    makeDonation({
      donor: restaurantDonor,
      coords: restCoords,
      address: restAddr,
      areaName: 'Gulberg III',
      status: 'partially_claimed',
      pickupStart: h(-1),
      pickupEnd: h(4),
      minPortion: 5,
      createdAt: h(-2),
      items: [
        {
          name: 'Crispy Vegetable Samosa Boxes',
          foodType: 'cooked',
          unit: 'packs',
          mealsPerUnit: 1,
          totalQty: 40,
          remainingQty: 25,
          bestBefore: h(4),
          photoUrl: FOOD_PHOTOS.samosa,
          note: 'Demo listing — 15 packs claimed, 25 still available',
          safetyChecks: SAFETY_OK,
          status: 'partially_claimed'
        }
      ]
    }),
    // 6. Partially claimed & collected (Household -> in_transit with Rider 1)
    makeDonation({
      donor: householdDonor,
      coords: homeCoords,
      address: homeAddr,
      areaName: 'Model Town',
      status: 'partially_claimed',
      pickupStart: h(-2),
      pickupEnd: h(3),
      minPortion: 2,
      createdAt: h(-3),
      items: [
        {
          name: 'Assorted Croissants & Bakery Packs',
          foodType: 'bakery',
          unit: 'packs',
          mealsPerUnit: 1,
          totalQty: 20,
          remainingQty: 10,
          bestBefore: h(5),
          photoUrl: FOOD_PHOTOS.croissants,
          note: 'Demo listing — 10 packs collected and in transit',
          safetyChecks: SAFETY_OK,
          status: 'partially_claimed'
        }
      ]
    }),
    // 7. Fully claimed (Restaurant -> assigned to Rider 1)
    makeDonation({
      donor: restaurantDonor,
      coords: restCoords,
      address: restAddr,
      areaName: 'Gulberg III',
      status: 'fully_claimed',
      pickupStart: h(-1),
      pickupEnd: h(2),
      allowPartial: false,
      createdAt: h(-3),
      items: [
        {
          name: 'Tomato Penne Pasta Trays',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 25,
          remainingQty: 0,
          bestBefore: h(3),
          photoUrl: FOOD_PHOTOS.pasta,
          note: 'Demo listing — full batch assigned for pickup',
          safetyChecks: SAFETY_OK,
          status: 'fully_claimed'
        }
      ]
    }),
    // 8. Fully claimed & collected (Household -> open dispatch)
    makeDonation({
      donor: householdDonor,
      coords: homeCoords,
      address: homeAddr,
      areaName: 'Garden Town',
      status: 'fully_claimed',
      pickupStart: h(-2),
      pickupEnd: h(2),
      allowPartial: false,
      createdAt: h(-4),
      items: [
        {
          name: 'Fresh Mixed Salad Bowls',
          foodType: 'fruit_veg',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 15,
          remainingQty: 0,
          bestBefore: h(2),
          photoUrl: FOOD_PHOTOS.saladBowl,
          note: 'Demo listing — awaiting volunteer drop-off',
          safetyChecks: SAFETY_OK,
          status: 'fully_claimed'
        }
      ]
    }),
    // 9. Completed / Delivered (Restaurant -> 60 meals rescued)
    makeDonation({
      donor: restaurantDonor,
      coords: restCoords,
      address: restAddr,
      areaName: 'Gulberg III',
      status: 'completed',
      pickupStart: d(-3),
      pickupEnd: new Date(d(-3).getTime() + 4 * 3600 * 1000),
      isWeddingSurplus: true,
      createdAt: d(-3),
      items: [
        {
          name: 'Wedding Buffet Biryani & Naan Surplus',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 60,
          remainingQty: 0,
          bestBefore: new Date(d(-3).getTime() + 5 * 3600 * 1000),
          photoUrl: FOOD_PHOTOS.biryani,
          note: 'Demo listing — completed delivery to Aashiana Shelter',
          safetyChecks: SAFETY_OK,
          status: 'fully_claimed'
        }
      ]
    }),
    // 10. Completed / Delivered (Restaurant -> 35 meals rescued)
    makeDonation({
      donor: restaurantDonor,
      coords: restCoords,
      address: restAddr,
      areaName: 'Liberty Market',
      status: 'completed',
      pickupStart: d(-2),
      pickupEnd: new Date(d(-2).getTime() + 3 * 3600 * 1000),
      createdAt: d(-2),
      items: [
        {
          name: 'Family Curry & Flatbread Packs',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 35,
          remainingQty: 0,
          bestBefore: new Date(d(-2).getTime() + 4 * 3600 * 1000),
          photoUrl: FOOD_PHOTOS.curry,
          note: 'Demo listing — confirmed delivered by donor',
          safetyChecks: SAFETY_OK,
          status: 'fully_claimed'
        }
      ]
    }),
    // 11. Completed / Delivered (Household -> 14 meals rescued)
    makeDonation({
      donor: householdDonor,
      coords: homeCoords,
      address: homeAddr,
      areaName: 'Model Town',
      status: 'completed',
      pickupStart: d(-1),
      pickupEnd: new Date(d(-1).getTime() + 3 * 3600 * 1000),
      createdAt: d(-1),
      items: [
        {
          name: 'Evening Dal & Rice Tiffin Boxes',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 14,
          remainingQty: 0,
          bestBefore: new Date(d(-1).getTime() + 4 * 3600 * 1000),
          photoUrl: FOOD_PHOTOS.lentilDal,
          note: 'Demo listing — confirmed delivered by donor',
          safetyChecks: SAFETY_OK,
          status: 'fully_claimed'
        }
      ]
    }),
    // 12. Expired (Household)
    makeDonation({
      donor: householdDonor,
      coords: homeCoords,
      address: homeAddr,
      areaName: 'Model Town',
      status: 'expired',
      pickupStart: d(-4),
      pickupEnd: new Date(d(-4).getTime() + 3 * 3600 * 1000),
      createdAt: d(-4),
      items: [
        {
          name: 'Surplus Sandwich & Bakery Tray',
          foodType: 'bakery',
          unit: 'packs',
          mealsPerUnit: 1,
          totalQty: 12,
          remainingQty: 12,
          bestBefore: d(-3),
          photoUrl: FOOD_PHOTOS.sandwiches,
          note: 'Demo listing — expired unclaimed after safety window',
          safetyChecks: SAFETY_OK,
          status: 'expired'
        }
      ]
    }),
    // 13. Available (Restaurant — safe 12h)
    makeDonation({
      donor: restaurantDonor,
      coords: [74.353, 31.515],
      address: restAddr,
      areaName: 'Gulberg III',
      status: 'available',
      pickupStart: h(0),
      pickupEnd: h(12),
      minPortion: 5,
      createdAt: h(-1),
      items: [
        {
          name: 'Whole-Wheat Roti & Naan Packs',
          foodType: 'bakery',
          unit: 'packs',
          mealsPerUnit: 1,
          totalQty: 30,
          remainingQty: 30,
          bestBefore: h(12),
          photoUrl: FOOD_PHOTOS.naanBread,
          note: 'Demo listing — sealed dry bakery packs safe for 12 hours',
          safetyChecks: SAFETY_OK,
          status: 'available'
        }
      ]
    }),
    // 14. Available (Restaurant — safe 14h)
    makeDonation({
      donor: restaurantDonor,
      coords: [74.346, 31.511],
      address: restAddr,
      areaName: 'Liberty Market',
      status: 'available',
      pickupStart: h(0),
      pickupEnd: h(14),
      minPortion: 4,
      createdAt: h(-1),
      items: [
        {
          name: 'Sealed Croissant & Pastry Boxes',
          foodType: 'bakery',
          unit: 'packs',
          mealsPerUnit: 1,
          totalQty: 24,
          remainingQty: 24,
          bestBefore: h(14),
          photoUrl: FOOD_PHOTOS.croissants,
          note: 'Demo listing — fresh boxed bakery items safe for 14 hours',
          safetyChecks: SAFETY_OK,
          status: 'available'
        }
      ]
    }),
    // 15. Available (Household — safe 11h)
    makeDonation({
      donor: householdDonor,
      coords: [74.326, 31.485],
      address: homeAddr,
      areaName: 'Model Town',
      status: 'available',
      pickupStart: h(0),
      pickupEnd: h(11),
      minPortion: 2,
      createdAt: h(-1),
      items: [
        {
          name: 'Chilled Salad & Chickpea Bowls',
          foodType: 'fruit_veg',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 16,
          remainingQty: 16,
          bestBefore: h(11),
          photoUrl: FOOD_PHOTOS.saladBowl,
          note: 'Demo listing — refrigerated meal bowls safe for 11 hours',
          safetyChecks: SAFETY_OK,
          status: 'available'
        }
      ]
    }),
    // 16. Available (Restaurant — safe 12h)
    makeDonation({
      donor: restaurantDonor,
      coords: [74.355, 31.514],
      address: restAddr,
      areaName: 'Gulberg III',
      status: 'available',
      pickupStart: h(0),
      pickupEnd: h(12),
      minPortion: 5,
      createdAt: h(-1),
      items: [
        {
          name: 'Sealed Tomato Penne Pasta Boxes',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 20,
          remainingQty: 20,
          bestBefore: h(12),
          photoUrl: FOOD_PHOTOS.pasta,
          note: 'Demo listing — chilled sealed meal boxes safe for 12 hours',
          safetyChecks: SAFETY_OK,
          status: 'available'
        }
      ]
    })
  ]);

  const ngoDropoff = 'Johar Town Relief Wing, Block G, Lahore (Demo NGO)';
  const ngoCoords = [74.2728, 31.4697];

  // --- Connected Claims ---
  const [
    claimSamosa,
    claimBakery,
    claimPasta,
    claimSalad,
    claimWedding,
    claimCurry,
    claimTiffin
  ] = await Claim.insertMany([
    {
      donationId: donations[4]._id,
      claimantId: ngoVerified._id,
      lines: [{ itemId: donations[4].items[0]._id, qty: 15 }],
      status: 'claimed',
      pickupCode: '1042',
      claimedAt: h(-1),
      expiresAt: h(3)
    },
    {
      donationId: donations[5]._id,
      claimantId: ngoVerified._id,
      lines: [{ itemId: donations[5].items[0]._id, qty: 10 }],
      status: 'collected',
      pickupCode: '2185',
      claimedAt: h(-2),
      expiresAt: h(2),
      collectedAt: h(-1),
      handoverTempC: 18,
      handoverNotes: 'Demo handover — sealed pastry boxes collected'
    },
    {
      donationId: donations[6]._id,
      claimantId: ngoVerified._id,
      lines: [{ itemId: donations[6].items[0]._id, qty: 25 }],
      status: 'claimed',
      pickupCode: '3309',
      claimedAt: h(-1),
      expiresAt: h(2)
    },
    {
      donationId: donations[7]._id,
      claimantId: ngoVerified._id,
      lines: [{ itemId: donations[7].items[0]._id, qty: 15 }],
      status: 'collected',
      pickupCode: '4471',
      claimedAt: h(-2),
      expiresAt: h(2),
      collectedAt: h(-1),
      handoverTempC: 6,
      handoverNotes: 'Demo handover — chilled salad bowls collected'
    },
    {
      donationId: donations[8]._id,
      claimantId: ngoVerified._id,
      lines: [{ itemId: donations[8].items[0]._id, qty: 60 }],
      status: 'picked_up',
      pickupCode: '5510',
      claimedAt: d(-3),
      expiresAt: new Date(d(-3).getTime() + 4 * 3600 * 1000),
      collectedAt: new Date(d(-3).getTime() + 20 * 60 * 1000),
      confirmedAt: new Date(d(-3).getTime() + 25 * 60 * 1000),
      confirmedBy: 'donor',
      deliveredTo: {
        name: ngoVerified.orgName,
        location: { type: 'Point', coordinates: ngoCoords }
      }
    },
    {
      donationId: donations[9]._id,
      claimantId: ngoVerified._id,
      lines: [{ itemId: donations[9].items[0]._id, qty: 35 }],
      status: 'picked_up',
      pickupCode: '6624',
      claimedAt: d(-2),
      expiresAt: new Date(d(-2).getTime() + 3 * 3600 * 1000),
      collectedAt: new Date(d(-2).getTime() + 22 * 60 * 1000),
      confirmedAt: new Date(d(-2).getTime() + 28 * 60 * 1000),
      confirmedBy: 'donor',
      deliveredTo: {
        name: ngoVerified.orgName,
        location: { type: 'Point', coordinates: ngoCoords }
      }
    },
    {
      donationId: donations[10]._id,
      claimantId: ngoVerified._id,
      lines: [{ itemId: donations[10].items[0]._id, qty: 14 }],
      status: 'picked_up',
      pickupCode: '7738',
      claimedAt: d(-1),
      expiresAt: new Date(d(-1).getTime() + 3 * 3600 * 1000),
      collectedAt: new Date(d(-1).getTime() + 18 * 60 * 1000),
      confirmedAt: new Date(d(-1).getTime() + 24 * 60 * 1000),
      confirmedBy: 'donor',
      deliveredTo: {
        name: ngoVerified.orgName,
        location: { type: 'Point', coordinates: ngoCoords }
      }
    }
  ]);

  // --- Connected Dispatches (open, assigned, in_transit, delivered) ---
  await Dispatch.insertMany([
    {
      donationId: donations[4]._id,
      claimId: claimSamosa._id,
      volunteerId: null,
      volunteerName: '',
      title: '15 Crispy Samosa Boxes (Demo Task)',
      pickupAddress: restAddr,
      dropoffAddress: ngoDropoff,
      distanceKm: 6.4,
      status: 'open',
      safeUntil: h(4)
    },
    {
      donationId: donations[7]._id,
      claimId: claimSalad._id,
      volunteerId: null,
      volunteerName: '',
      title: '15 Fresh Salad Bowls (Demo Task)',
      pickupAddress: homeAddr,
      dropoffAddress: ngoDropoff,
      distanceKm: 4.8,
      status: 'open',
      safeUntil: h(2)
    },
    {
      donationId: donations[6]._id,
      claimId: claimPasta._id,
      volunteerId: rider1._id,
      volunteerName: rider1.name,
      title: '25 Tomato Penne Pasta Trays (Demo Task)',
      pickupAddress: restAddr,
      dropoffAddress: ngoDropoff,
      distanceKm: 6.2,
      status: 'assigned',
      safeUntil: h(3)
    },
    {
      donationId: donations[5]._id,
      claimId: claimBakery._id,
      volunteerId: rider1._id,
      volunteerName: rider1.name,
      title: '10 Croissants & Bakery Packs (Demo Task)',
      pickupAddress: homeAddr,
      dropoffAddress: ngoDropoff,
      distanceKm: 5.1,
      status: 'in_transit',
      riderLocation: { lat: 31.4775, lng: 74.298, updatedAt: new Date() },
      safeUntil: h(5)
    },
    {
      donationId: donations[8]._id,
      claimId: claimWedding._id,
      volunteerId: rider1._id,
      volunteerName: rider1.name,
      title: '60 Wedding Biryani & Naan Meals (Demo)',
      pickupAddress: restAddr,
      dropoffAddress: ngoDropoff,
      distanceKm: 6.4,
      status: 'delivered',
      safeUntil: new Date(d(-3).getTime() + 5 * 3600 * 1000)
    },
    {
      donationId: donations[9]._id,
      claimId: claimCurry._id,
      volunteerId: rider2._id,
      volunteerName: rider2.name,
      title: '35 Family Curry & Flatbread Packs (Demo)',
      pickupAddress: restAddr,
      dropoffAddress: ngoDropoff,
      distanceKm: 5.9,
      status: 'delivered',
      safeUntil: new Date(d(-2).getTime() + 4 * 3600 * 1000)
    },
    {
      donationId: donations[10]._id,
      claimId: claimTiffin._id,
      volunteerId: rider2._id,
      volunteerName: rider2.name,
      title: '14 Evening Dal & Rice Tiffin Boxes (Demo)',
      pickupAddress: homeAddr,
      dropoffAddress: ngoDropoff,
      distanceKm: 4.9,
      status: 'delivered',
      safeUntil: new Date(d(-1).getTime() + 4 * 3600 * 1000)
    }
  ]);

  // --- Sample In-App Notifications (email/SMS/push stay disabled) ---
  await Notification.insertMany([
    {
      userId: restaurantDonor._id,
      type: 'rescue_completed',
      title: 'Demo Rescue Completed',
      message: 'Your Wedding Buffet Biryani & Naan Surplus (60 meals) was delivered to Aashiana Relief Shelter.',
      link: '/donor/dashboard',
      read: false
    },
    {
      userId: rider1._id,
      type: 'dispatch_assigned',
      title: 'Demo Delivery Assigned',
      message: '25 Tomato Penne Pasta Trays are ready for pickup from Dastarkhwan Kitchen & Grill.',
      link: '/volunteer/tasks',
      read: false
    },
    {
      userId: admin._id,
      type: 'admin_notice',
      title: 'Demo NGO Pending Verification',
      message: 'Umeed Community Kitchen (Demo NGO) is awaiting admin verification.',
      link: '/admin/dashboard',
      read: false
    }
  ]);

  console.log('[seed] Demo dataset created successfully:');
  console.log(`  Admin:      ${admin.email}`);
  console.log(`  Donors:     ${restaurantDonor.email} (restaurant), ${householdDonor.email} (household)`);
  console.log(`  NGOs:       ${ngoVerified.email} (verified), ${ngoPending.email} (pending)`);
  console.log(`  Volunteers: ${rider1.email} (assigned/in_transit/delivered), ${rider2.email} (delivered)`);
  console.log(`  Donations:  ${donations.length} (8 available [5 safe 11-14h], 2 partially_claimed, 2 fully_claimed, 3 completed, 1 expired)`);
  console.log('  Claims:     7 (2 claimed, 2 collected, 3 picked_up => 109 meals rescued)');
  console.log('  Dispatches: 7 (2 open, 1 assigned, 1 in_transit, 3 delivered)');
  console.log('  Password for all demo accounts: Demo@1234');
  console.log('  Avatars: empty (UI displays first letter of first name). Email/push disabled.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] Failed:', err.message || err);
  process.exit(1);
});
