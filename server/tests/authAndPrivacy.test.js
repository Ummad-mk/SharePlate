import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { clearTestDB, startTestDB, stopTestDB } from './setup.js';

const app = createApp();

describe('Auth, Role Guards, Validation & Location Privacy', () => {
  beforeAll(async () => {
    await startTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await stopTestDB();
  });

  it('signs up donor & volunteer, never leaks passwordHash, and enforces 403 on donor-only routes', async () => {
    const donorRes = await request(app).post('/api/auth/signup').send({
      name: 'Chef Usman',
      email: 'donor@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'donor',
      orgName: 'Nishat Banquet'
    });
    expect(donorRes.status).toBe(201);
    expect(donorRes.body.user.passwordHash).toBeUndefined();
    expect(donorRes.body.token).toBeTruthy();

    const volRes = await request(app).post('/api/auth/signup').send({
      name: 'Fatima Begum',
      email: 'vol@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'volunteer',
      orgName: 'Edhi Shelter'
    });
    expect(volRes.status).toBe(201);

    // Volunteer calling donor-only POST /api/donations must get 403
    const forbiddenRes = await request(app)
      .post('/api/donations')
      .set('Authorization', `Bearer ${volRes.body.token}`)
      .send({});
    expect(forbiddenRes.status).toBe(403);
  });

  it('rejects invalid donation payload with 400 Zod error and hides exact address publicly', async () => {
    const donorRes = await request(app).post('/api/auth/signup').send({
      name: 'Chef Usman',
      email: 'donor2@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'donor'
    });
    const token = donorRes.body.token;

    // Missing safetyChecks = 400
    const badRes = await request(app)
      .post('/api/donations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        address: 'Private Street 12',
        areaName: 'Gulberg III',
        location: { type: 'Point', coordinates: [74.3512, 31.5135] },
        pickupWindowStart: new Date().toISOString(),
        pickupWindowEnd: new Date(Date.now() + 3 * 3600_000).toISOString(),
        items: []
      });
    expect(badRes.status).toBe(400);
    expect(badRes.body.code).toBe('VALIDATION_ERROR');

    // Valid donation
    const created = await request(app)
      .post('/api/donations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        address: 'House 42, Secret Lane, Gulberg III, Lahore',
        areaName: 'Gulberg III',
        location: { type: 'Point', coordinates: [74.3512, 31.5135] },
        pickupWindowStart: new Date().toISOString(),
        pickupWindowEnd: new Date(Date.now() + 3 * 3600_000).toISOString(),
        items: [
          {
            name: 'Chicken Biryani',
            foodType: 'cooked',
            unit: 'meals',
            totalQty: 50,
            bestBefore: new Date(Date.now() + 2 * 3600_000).toISOString(),
            safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
          }
        ]
      });
    expect(created.status).toBe(201);
    const donationId = created.body.donation._id;

    // Public list & detail must NOT contain exact address or exact location
    const listRes = await request(app).get('/api/donations');
    expect(listRes.status).toBe(200);
    expect(listRes.body.donations[0].address).toBeUndefined();
    expect(listRes.body.donations[0].location).toBeUndefined();
    expect(listRes.body.donations[0].areaName).toBe('Gulberg III');

    const detailRes = await request(app).get(`/api/donations/${donationId}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.donation.address).toBeUndefined();
    expect(detailRes.body.hasPrivateAccess).toBe(false);
  });
});
