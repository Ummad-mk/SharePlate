import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { Notification } from '../src/models/Notification.js';
import { User } from '../src/models/User.js';
import { clearTestDB, startTestDB, stopTestDB } from './setup.js';

const app = createApp();

async function signup(payload) {
  const res = await request(app)
    .post('/api/auth/signup')
    .send({
      acceptTerms: true,
      password: 'Password@123',
      ...payload
    });
  expect(res.status).toBe(201);
  return { token: res.body.token, user: res.body.user };
}

async function createDonation(token, overrides = {}) {
  const bestBefore = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();
  const res = await request(app)
    .post('/api/donations')
    .set('Authorization', `Bearer ${token}`)
    .send({
      address: '123 MM Alam Road, Gulberg III, Lahore',
      areaName: 'Gulberg III',
      location: { type: 'Point', coordinates: [74.3512, 31.5135] },
      pickupWindowStart: new Date().toISOString(),
      pickupWindowEnd: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
      allowPartial: true,
      minPortion: 5,
      items: [
        {
          name: 'Chicken Biryani Trays',
          foodType: 'cooked',
          unit: 'meals',
          mealsPerUnit: 1,
          totalQty: 50,
          bestBefore,
          safetyChecks: {
            cooked: true,
            covered: true,
            storedProperly: true,
            noLeftoversFromPlates: true
          }
        }
      ],
      ...overrides
    });
  expect(res.status).toBe(201);
  return res.body.donation;
}

describe('General chat, per-item private chat, nearby alerts & partial claims', () => {
  beforeAll(async () => {
    await startTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await stopTestDB();
  });

  it('allows all roles to talk in general community chat', async () => {
    const donor = await signup({ name: 'Donor A', email: 'donor-a@test.pk', role: 'donor', orgName: 'Royal Hall' });
    const vol = await signup({ name: 'Vol A', email: 'vol-a@test.pk', role: 'volunteer', orgName: 'Edhi Rider' });

    const post1 = await request(app)
      .post('/api/chat/general')
      .set('Authorization', `Bearer ${donor.token}`)
      .send({ text: 'Fresh trays available in Gulberg tonight!' });
    expect(post1.status).toBe(201);

    const post2 = await request(app)
      .post('/api/chat/general')
      .set('Authorization', `Bearer ${vol.token}`)
      .send({ text: 'I am near Liberty and can pick up.' });
    expect(post2.status).toBe(201);

    const listRes = await request(app)
      .get('/api/chat/general')
      .set('Authorization', `Bearer ${donor.token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.messages).toHaveLength(2);
    expect(listRes.body.messages[0].senderId.role).toBe('donor');
    expect(listRes.body.messages[1].senderId.role).toBe('volunteer');
  });

  it('keeps per-item private chat strictly between donor and each interested user', async () => {
    const donor = await signup({ name: 'Donor B', email: 'donor-b@test.pk', role: 'donor', orgName: 'Nishat' });
    const volA = await signup({ name: 'Vol A', email: 'vol-a2@test.pk', role: 'volunteer', orgName: 'Hope NGO' });
    const volB = await signup({ name: 'Vol B', email: 'vol-b2@test.pk', role: 'volunteer', orgName: 'Rider B' });

    const donation = await createDonation(donor.token);

    // Volunteer A starts private chat before claiming
    const sendA = await request(app)
      .post(`/api/chat/items/${donation._id}`)
      .set('Authorization', `Bearer ${volA.token}`)
      .send({ text: 'Can we take 20 meals at 8pm?' });
    expect(sendA.status).toBe(201);

    // Donor sees the private thread in /api/chat/threads and replies
    const donorThreads = await request(app)
      .get('/api/chat/threads')
      .set('Authorization', `Bearer ${donor.token}`);
    expect(donorThreads.status).toBe(200);
    expect(donorThreads.body.itemThreads).toHaveLength(1);
    expect(donorThreads.body.itemThreads[0].peerId).toBe(volA.user._id);

    const replyDonor = await request(app)
      .post(`/api/chat/items/${donation._id}`)
      .set('Authorization', `Bearer ${donor.token}`)
      .send({ text: 'Yes, Rear Gate 2 works!', peerId: volA.user._id });
    expect(replyDonor.status).toBe(201);

    // Volunteer A sees both messages
    const volAMsgs = await request(app)
      .get(`/api/chat/items/${donation._id}`)
      .set('Authorization', `Bearer ${volA.token}`);
    expect(volAMsgs.status).toBe(200);
    expect(volAMsgs.body.messages).toHaveLength(2);

    // Volunteer B sees 0 messages (completely private)
    const volBMsgs = await request(app)
      .get(`/api/chat/items/${donation._id}`)
      .set('Authorization', `Bearer ${volB.token}`);
    expect(volBMsgs.status).toBe(200);
    expect(volBMsgs.body.messages).toHaveLength(0);

    // Donor received notification about private item message
    const notifs = await Notification.find({ userId: donor.user._id, type: 'new_message' });
    expect(notifs).toHaveLength(1);
  });

  it('notifies nearby verified volunteers, supports partial claims, and shows claim threads to donors', async () => {
    const donor = await signup({ name: 'Donor C', email: 'donor-c@test.pk', role: 'donor', orgName: 'Royal Hall' });
    const nearbyVol = await signup({
      name: 'Nearby Vol',
      email: 'nearby-vol@test.pk',
      role: 'volunteer',
      baseLocation: { type: 'Point', coordinates: [74.352, 31.514] },
      radiusKm: 10
    });
    await User.updateOne({ _id: nearbyVol.user._id }, { $set: { isVerified: true } });

    const donation = await createDonation(donor.token);

    // Check nearby volunteer notification
    const volNotifs = await Notification.find({ userId: nearbyVol.user._id });
    expect(volNotifs.length).toBeGreaterThanOrEqual(1);
    expect(volNotifs[0].link).toContain(donation._id);

    // Partial claim: 20 out of 50 meals
    const claimRes = await request(app)
      .post(`/api/donations/${donation._id}/claims`)
      .set('Authorization', `Bearer ${nearbyVol.token}`)
      .send({ lines: [{ itemId: donation.items[0]._id, qty: 20 }] });
    expect(claimRes.status).toBe(201);
    expect(claimRes.body.donation.status).toBe('partially_claimed');
    expect(claimRes.body.donation.items[0].remainingQty).toBe(30);

    // Still visible to all in public feed with 30 remaining
    const feedRes = await request(app).get('/api/donations');
    expect(feedRes.status).toBe(200);
    expect(feedRes.body.donations).toHaveLength(1);
    expect(feedRes.body.donations[0].items[0].remainingQty).toBe(30);

    // Donor sees the claim thread in /api/chat/threads
    const donorThreads = await request(app)
      .get('/api/chat/threads')
      .set('Authorization', `Bearer ${donor.token}`);
    expect(donorThreads.status).toBe(200);
    expect(donorThreads.body.claimThreads).toHaveLength(1);
  });
});
