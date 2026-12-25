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
    organization: 'SharePlate Operations',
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
