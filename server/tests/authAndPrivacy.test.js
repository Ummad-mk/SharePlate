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

  it('allows cross-site login from allowed origin even with stale cookie, and blocks untrusted origins', async () => {
    const signupRes = await request(app).post('/api/auth/signup').send({
      name: 'Cross Site Tester',
      email: 'cors-user@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'donor'
    });
    expect(signupRes.status).toBe(201);

    // Allowed cross-site login with stale sp_token cookie must succeed
    const loginRes = await request(app)
      .post('/api/auth/login')
      .set('Cookie', ['sp_token=stale-token'])
      .set('Origin', 'http://localhost:5173')
      .set('Sec-Fetch-Site', 'cross-site')
      .send({ email: 'cors-user@shareplate.pk', password: 'password123' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();

    // Untrusted Origin on mutating cookie-auth request must still return 403 CSRF_BLOCKED
    const blockedRes = await request(app)
      .post('/api/donations')
      .set('Cookie', [`sp_token=${loginRes.body.token}`])
      .set('Origin', 'https://evil.example')
      .send({});
    expect(blockedRes.status).toBe(403);
    expect(blockedRes.body.code).toBe('CSRF_BLOCKED');
  });

  it('auto-groups custom domain emails (@eidi.com) into one shared NGO with shared claims', async () => {
    const donorRes = await request(app).post('/api/auth/signup').send({
      name: 'Donor Kitchen',
      email: 'kitchen@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'donor'
    });
    const donRes = await request(app)
      .post('/api/donations')
      .set('Authorization', `Bearer ${donorRes.body.token}`)
      .send({
        address: 'Model Town, Lahore',
        areaName: 'Model Town',
        location: { type: 'Point', coordinates: [74.324, 31.483] },
        pickupWindowStart: new Date().toISOString(),
        pickupWindowEnd: new Date(Date.now() + 3 * 3600_000).toISOString(),
        items: [
          {
            name: 'Warm Daal Chawal',
            foodType: 'cooked',
            unit: 'meals',
            totalQty: 30,
            bestBefore: new Date(Date.now() + 2 * 3600_000).toISOString(),
            safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
          }
        ]
      });
    const donationId = donRes.body.donation._id;
    const itemId = donRes.body.donation.items[0]._id;

    const alice = await request(app).post('/api/auth/signup').send({
      name: 'Alice Eidi',
      email: 'alice@eidi.com',
      password: 'password123',
      acceptTerms: true,
      role: 'volunteer',
      orgName: 'Eidi Foundation'
    });
    const bob = await request(app).post('/api/auth/signup').send({
      name: 'Bob Eidi',
      email: 'bob@eidi.com',
      password: 'password123',
      acceptTerms: true,
      role: 'volunteer'
    });

    expect(alice.body.user.orgDomain).toBe('eidi.com');
    expect(bob.body.user.orgDomain).toBe('eidi.com');
    expect(bob.body.user.orgName).toBe('Eidi Foundation');

    // Alice claims the donation; Bob must see it in GET /api/claims/mine
    const claimRes = await request(app)
      .post(`/api/donations/${donationId}/claims`)
      .set('Authorization', `Bearer ${alice.body.token}`)
      .send({ lines: [{ itemId, qty: 10 }] });
    expect(claimRes.status).toBe(201);

    const bobClaims = await request(app)
      .get('/api/claims/mine')
      .set('Authorization', `Bearer ${bob.body.token}`);
    expect(bobClaims.status).toBe(200);
    expect(bobClaims.body.claims.length).toBe(1);
    expect(bobClaims.body.claims[0]._id).toBe(claimRes.body.claim._id);
  });

  it('allows a rider to decline an open dispatch while keeping it available for other riders', async () => {
    const donorRes = await request(app).post('/api/auth/signup').send({
      name: 'Donor',
      email: 'donor-disp@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'donor'
    });
    const shelterRes = await request(app).post('/api/auth/signup').send({
      name: 'Shelter',
      email: 'shelter-disp@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'volunteer'
    });
    const rider1 = await request(app).post('/api/auth/signup').send({
      name: 'Rider One',
      email: 'rider1@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'volunteer'
    });
    const rider2 = await request(app).post('/api/auth/signup').send({
      name: 'Rider Two',
      email: 'rider2@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'volunteer'
    });

    const donRes = await request(app)
      .post('/api/donations')
      .set('Authorization', `Bearer ${donorRes.body.token}`)
      .send({
        address: 'Gulberg II, Lahore',
        areaName: 'Gulberg II',
        location: { type: 'Point', coordinates: [74.34, 31.52] },
        pickupWindowStart: new Date().toISOString(),
        pickupWindowEnd: new Date(Date.now() + 3 * 3600_000).toISOString(),
        items: [
          {
            name: 'Fresh Naan Boxes',
            foodType: 'bakery',
            unit: 'packs',
            totalQty: 15,
            bestBefore: new Date(Date.now() + 2 * 3600_000).toISOString(),
            safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
          }
        ]
      });
    const claimRes = await request(app)
      .post(`/api/donations/${donRes.body.donation._id}/claims`)
      .set('Authorization', `Bearer ${shelterRes.body.token}`)
      .send({ lines: [{ itemId: donRes.body.donation.items[0]._id, qty: 15 }] });
    const dispatchId = claimRes.body.dispatch._id;

    // Rider 1 declines the dispatch
    const declineRes = await request(app)
      .post(`/api/dispatches/${dispatchId}/decline`)
      .set('Authorization', `Bearer ${rider1.body.token}`);
    expect(declineRes.status).toBe(200);

    // Rider 1 no longer sees it
    const list1 = await request(app)
      .get('/api/dispatches')
      .set('Authorization', `Bearer ${rider1.body.token}`);
    expect(list1.body.dispatches.some((d) => d._id === dispatchId)).toBe(false);

    // Rider 2 still sees it and can accept it
    const list2 = await request(app)
      .get('/api/dispatches')
      .set('Authorization', `Bearer ${rider2.body.token}`);
    expect(list2.body.dispatches.some((d) => d._id === dispatchId)).toBe(true);

    const acceptRes = await request(app)
      .post(`/api/dispatches/${dispatchId}/accept`)
      .set('Authorization', `Bearer ${rider2.body.token}`);
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.dispatch.status).toBe('assigned');
  });

  it('allows any logged-in user to post a Story of Hope and only the author/admin to delete it', async () => {
    const unauth = await request(app)
      .post('/api/stories')
      .send({ quote: 'This story should fail without authentication.' });
    expect(unauth.status).toBe(401);

    const author = await request(app).post('/api/auth/signup').send({
      name: 'Story Author',
      email: 'story-author@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'donor',
      orgName: 'Hope Kitchen'
    });
    const other = await request(app).post('/api/auth/signup').send({
      name: 'Other User',
      email: 'story-other@shareplate.pk',
      password: 'password123',
      acceptTerms: true,
      role: 'volunteer'
    });

    const createRes = await request(app)
      .post('/api/stories')
      .set('Authorization', `Bearer ${author.body.token}`)
      .send({
        quote: 'We shared 50 warm meals from our family dinner and a rider delivered them in 25 minutes.',
        areaName: 'Model Town, Lahore'
      });
    expect(createRes.status).toBe(201);
    const storyId = createRes.body.story._id;

    const listRes = await request(app).get('/api/stories');
    expect(listRes.status).toBe(200);
    expect(listRes.body.stories.some((s) => s._id === storyId)).toBe(true);

    const forbiddenDelete = await request(app)
      .delete(`/api/stories/${storyId}`)
      .set('Authorization', `Bearer ${other.body.token}`);
    expect(forbiddenDelete.status).toBe(403);

    const okDelete = await request(app)
      .delete(`/api/stories/${storyId}`)
      .set('Authorization', `Bearer ${author.body.token}`);
    expect(okDelete.status).toBe(200);
  });
});
