import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { Claim } from '../src/models/Claim.js';
import { Donation } from '../src/models/Donation.js';
import { runMaintenanceTick } from '../src/jobs/cronJobs.js';
import { clearTestDB, startTestDB, stopTestDB } from './setup.js';

const app = createApp();

describe('Atomic Claiming, Concurrency, OTP Lockout & Cron Jobs', () => {
  beforeAll(async () => {
    await startTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await stopTestDB();
  });

  it('prevents overselling when 20 simultaneous claims target 100 meals', async () => {
    const donor = await request(app).post('/api/auth/signup').send({
      name: 'Donor',
      email: 'd1@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'donor'
    });

    const donRes = await request(app)
      .post('/api/donations')
      .set('Authorization', `Bearer ${donor.body.token}`)
      .send({
        address: 'MM Alam Road, Gulberg III',
        areaName: 'Gulberg III',
        location: { type: 'Point', coordinates: [74.3512, 31.5135] },
        pickupWindowStart: new Date().toISOString(),
        pickupWindowEnd: new Date(Date.now() + 4 * 3600_000).toISOString(),
        allowPartial: true,
        minPortion: 1,
        items: [
          {
            name: 'Biryani Trays',
            foodType: 'cooked',
            unit: 'meals',
            totalQty: 100,
            bestBefore: new Date(Date.now() + 3 * 3600_000).toISOString(),
            safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
          }
        ]
      });

    const donationId = donRes.body.donation._id;
    const itemId = donRes.body.donation.items[0]._id;

    // Create 20 volunteer accounts and fire 20 concurrent claims for 10 meals each (=200 requested vs 100 available)
    const tokens = await Promise.all(
      Array.from({ length: 20 }, (_, idx) =>
        request(app)
          .post('/api/auth/signup')
          .send({
            name: `Vol ${idx}`,
            email: `vol${idx}@shareplate.pk`,
            password: 'password123',
      acceptTerms: true,
            role: 'volunteer'
          })
          .then((r) => r.body.token)
      )
    );

    const results = await Promise.all(
      tokens.map((tok) =>
        request(app)
          .post(`/api/donations/${donationId}/claims`)
          .set('Authorization', `Bearer ${tok}`)
          .send({ lines: [{ itemId, qty: 10 }] })
      )
    );

    const succeeded = results.filter((r) => r.status === 201);
    const rejected = results.filter((r) => r.status === 409);

    expect(succeeded.length).toBe(10);
    expect(rejected.length).toBe(10);

    const updatedDonation = await Donation.findById(donationId);
    expect(updatedDonation.items[0].remainingQty).toBe(0);
    expect(updatedDonation.status).toBe('fully_claimed');
  }, 15000);

  it('locks pickup code confirmation after 5 failed attempts and returns expired claims via cron', async () => {
    const donor = await request(app).post('/api/auth/signup').send({
      name: 'Donor',
      email: 'd2@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'donor'
    });
    const vol = await request(app).post('/api/auth/signup').send({
      name: 'Vol',
      email: 'v2@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'volunteer'
    });

    const donRes = await request(app)
      .post('/api/donations')
      .set('Authorization', `Bearer ${donor.body.token}`)
      .send({
        address: 'Model Town',
        areaName: 'Model Town',
        location: { type: 'Point', coordinates: [74.324, 31.483] },
        pickupWindowStart: new Date().toISOString(),
        pickupWindowEnd: new Date(Date.now() + 4 * 3600_000).toISOString(),
        items: [
          {
            name: 'Sourdough Loaves',
            foodType: 'bakery',
            unit: 'packs',
            totalQty: 20,
            bestBefore: new Date(Date.now() + 3 * 3600_000).toISOString(),
            safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
          }
        ]
      });

    const donationId = donRes.body.donation._id;
    const itemId = donRes.body.donation.items[0]._id;

    const claimRes = await request(app)
      .post(`/api/donations/${donationId}/claims`)
      .set('Authorization', `Bearer ${vol.body.token}`)
      .send({ lines: [{ itemId, qty: 10 }] });
    expect(claimRes.status).toBe(201);
    const claimId = claimRes.body.claim._id;

    // 5 wrong code attempts -> 6th attempt returns 429 CODE_LOCKED
    for (let i = 0; i < 5; i++) {
      const bad = await request(app)
        .post(`/api/claims/${claimId}/confirm`)
        .set('Authorization', `Bearer ${donor.body.token}`)
        .send({ code: '0000' });
      expect(bad.status).toBe(400);
    }

    const locked = await request(app)
      .post(`/api/claims/${claimId}/confirm`)
      .set('Authorization', `Bearer ${donor.body.token}`)
      .send({ code: claimRes.body.claim.pickupCode });
    expect(locked.status).toBe(429);

    // Expire claim and verify cron returns 10 packs back to donation
    await Claim.findByIdAndUpdate(claimId, { expiresAt: new Date(Date.now() - 1000) });
    await runMaintenanceTick(null);

    const timedOut = await Claim.findById(claimId);
    expect(timedOut.status).toBe('timed_out');
    const restored = await Donation.findById(donationId);
    expect(restored.items[0].remainingQty).toBe(20);
  });
});
