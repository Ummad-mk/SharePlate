export const STORAGE_KEYS = {
  DONATIONS: 'shareplate_donations_v2',
  CLAIMS: 'shareplate_claims_v2',
  TASKS: 'shareplate_tasks_v2',
  USER: 'shareplate_current_user_v2',
  THEME: 'shareplate_theme_v1',
  NOTIFICATIONS: 'shareplate_notifications_v2',
  IMPACT: 'shareplate_impact_stats_v2',
  REPORTS: 'shareplate_reports_v2'
};

export const ROLES = {
  DONOR: 'donor',
  RECEIVER: 'receiver',
  VOLUNTEER: 'volunteer',
  ADMIN: 'admin'
};

export const DEFAULT_USERS = {
  donor: {
    name: 'Chef Usman Tariq',
    organization: 'Nishat Banquet & Royal Hall',
    email: 'usman@nishatbanquets.pk',
    role: 'donor',
    avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=200&q=80',
    verified: true,
    badges: ['PFA A-Grade Certified', 'Lahore Food Hero', 'Gold Donor']
  },
  receiver: {
    name: 'Fatima Begum & Team',
    organization: 'Edhi Foundation Shelter Home Lahore',
    email: 'care@edhilahore.org',
    role: 'receiver',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    verified: true,
    badges: ['Verified Shelter', 'Edhi Foundation Chapter']
  },
  volunteer: {
    name: 'Hamza Malik',
    organization: 'Swift Wheels Lahore Rescue',
    email: 'hamza.malik@volunteer.pk',
    role: 'volunteer',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    verified: true,
    badges: ['Speedy Deliverer', 'Level 4 Rescue Hero']
  },
  admin: {
    name: 'Zainab Siddiqui',
    organization: 'SharePlate Lahore Operations',
    email: 'zainab.siddiqui@shareplate.pk',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    verified: true,
    badges: ['Super Admin', 'Punjab Food Safety Auditor']
  }
};

export const ROLE_DASHBOARD_ROUTES = {
  donor: '/donor/dashboard',
  receiver: '/receiver/feed',
  volunteer: '/volunteer/tasks',
  admin: '/admin/dashboard'
};

export const INITIAL_DONATIONS = [
  {
    id: 'food-101',
    title: '60 Servings Chicken Dum Biryani & Mint Raita',
    type: 'cooked',
    category: 'Cooked Meals',
    quantity: '60 servings (~25 kg)',
    photo: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    donor: {
      name: 'Nishat Banquet & Royal Hall',
      type: 'Wedding Hall',
      rating: 4.95,
      phone: '+92 42 3575 8899'
    },
    address: 'MM Alam Road, Gulberg III, Lahore',
    lat: 31.5135,
    lng: 74.3512,
    distance: '1.4 km',
    safeUntil: new Date(Date.now() + 3.5 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    isWeddingSurplus: true,
    foodSafetyVerified: true,
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    notes: 'Cooked fresh for valima reception. Held in thermal insulated stainless containers at 68°C. PFA Certified.'
  },
  {
    id: 'food-102',
    title: 'Artisan Sourdough & Croissant Crates',
    type: 'bakery',
    category: 'Bakery & Bread',
    quantity: '40 loaves & 25 pastries',
    photo: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    donor: {
      name: 'Jalal Sons Bakery & Deli',
      type: 'Bakery',
      rating: 4.85,
      phone: '+92 42 3571 2233'
    },
    address: 'Main Market, Gulberg II, Lahore',
    lat: 31.5240,
    lng: 74.3465,
    distance: '2.1 km',
    safeUntil: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    isWeddingSurplus: false,
    foodSafetyVerified: true,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    notes: 'Fresh morning artisan bake. Packed in paper bags ready for immediate pickup.'
  },
  {
    id: 'food-103',
    title: '80 Plates Chicken Karahi, Daal Makhani & Roghni Naan',
    type: 'cooked',
    category: 'Cooked Meals',
    quantity: '80 meals',
    photo: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    donor: {
      name: 'Haveli Heritage Banquet',
      type: 'Wedding Hall',
      rating: 4.9,
      phone: '+92 42 3765 4433'
    },
    address: 'Fort Road Heritage Enclave, Walled City, Lahore',
    lat: 31.5880,
    lng: 74.3120,
    distance: '3.8 km',
    safeUntil: new Date(Date.now() + 1.75 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    isWeddingSurplus: true,
    foodSafetyVerified: true,
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    notes: 'Wedding reception surplus, segregated hygienically in heat-sealed containers.'
  },
  {
    id: 'food-104',
    title: 'Fresh Farm Produce: Apples, Tomatoes & Oranges',
    type: 'produce',
    category: 'Raw Produce',
    quantity: '50 kg assorted crates',
    photo: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=800&q=80',
    donor: {
      name: 'GreenValley Hypermarket',
      type: 'Grocery Store',
      rating: 4.8,
      phone: '+92 42 3588 9911'
    },
    address: 'Mall of Lahore, Cantonment, Lahore',
    lat: 31.5360,
    lng: 74.3720,
    distance: '4.2 km',
    safeUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    status: 'claimed',
    claimedBy: "SOS Children's Village Lahore",
    claimedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    isWeddingSurplus: false,
    foodSafetyVerified: true,
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    notes: 'Grade-A fresh produce, ripe and nutritious.'
  },
  {
    id: 'food-105',
    title: '65 Boxed Club Sandwiches & Fresh Juices',
    type: 'packaged',
    category: 'Packaged Snacks',
    quantity: '65 meal boxes',
    photo: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80',
    donor: {
      name: 'Arfa Tower Tech Cafeteria',
      type: 'Corporate Cafeteria',
      rating: 4.9,
      phone: '+92 42 3591 0022'
    },
    address: 'Arfa Software Technology Park, Ferozepur Road, Lahore',
    lat: 31.4755,
    lng: 74.3420,
    distance: '3.4 km',
    safeUntil: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
    status: 'assigned',
    claimedBy: 'Edhi Foundation Shelter Home',
    assignedVolunteer: 'Hamza Malik',
    isWeddingSurplus: false,
    foodSafetyVerified: true,
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    notes: 'Individually boxed in eco-friendly biodegradable cartons.'
  },
  {
    id: 'food-106',
    title: '45 L Fresh Whole Milk & Dairy Pails',
    type: 'packaged',
    category: 'Dairy',
    quantity: '45 Litres',
    photo: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
    donor: {
      name: 'Punjab Pure Dairy Co.',
      type: 'Dairy Supplier',
      rating: 4.92,
      phone: '+92 42 3511 6677'
    },
    address: 'Model Town Link Road Warehouse, Lahore',
    lat: 31.4880,
    lng: 74.3210,
    distance: '2.7 km',
    safeUntil: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    status: 'available',
    isWeddingSurplus: false,
    foodSafetyVerified: true,
    createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
    notes: 'PFA pasteurized, stored in insulated chilled canisters.'
  }
];

export const INITIAL_NOTIFICATIONS = [
  { id: 'notif-1', title: 'New food surplus nearby!', message: 'Nishat Banquets posted 60 servings of Biryani (1.4 km away in Gulberg)', time: '10m ago', unread: true },
  { id: 'notif-2', title: 'Claim confirmed!', message: 'Your claim for Arfa Tower boxed lunches has been matched with volunteer Hamza Malik.', time: '45m ago', unread: true },
  { id: 'notif-3', title: 'Volunteer Rescue Success', message: 'Jalal Sons bakery delivery to Saylani Shelter completed. 40 meals saved!', time: '2h ago', unread: false }
];

export const INITIAL_IMPACT = {
  mealsSaved: 14850,
  kgDiverted: 6920,
  activeDonors: 165,
  partnerNGOs: 74,
  co2SavedKg: 17300
};

export const INITIAL_CLAIMS = [
  {
    claimId: 'CLM-8821',
    donationId: 'food-104',
    title: 'Fresh Farm Produce: Apples, Tomatoes & Oranges',
    donor: 'GreenValley Hypermarket',
    address: 'Mall of Lahore, Cantonment, Lahore',
    receiverName: "SOS Children's Village Lahore",
    status: 'Claimed',
    claimedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    otpCode: '4928'
  }
];

export const INITIAL_TASKS = [
  {
    taskId: 'TSK-301',
    donationId: 'food-105',
    title: '65 Boxed Club Sandwiches & Fresh Juices',
    pickup: 'Arfa Tower Tech Cafeteria, Ferozepur Road, Lahore',
    dropoff: 'Edhi Foundation Shelter Home, Allama Iqbal Town, Lahore',
    distance: '3.4 km route',
    status: 'assigned',
    volunteerName: 'Hamza Malik',
    safeUntil: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString()
  }
];

export const DEMO_GEO_DATABASE = {
  'gulberg': [31.5120, 74.3480],
  'mm alam': [31.5135, 74.3512],
  'dha': [31.4700, 74.4100],
  'johar town': [31.4697, 74.2728],
  'model town': [31.4880, 74.3210],
  'mall road': [31.5580, 74.3200],
  'anarkali': [31.5690, 74.3140],
  'walled city': [31.5880, 74.3120],
  'fort road': [31.5880, 74.3120],
  'bahria town': [31.3650, 74.1850],
  'lahore': [31.5204, 74.3587]
};
