import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { env } from '../src/config/env.js';

const sent = [];
vi.mock('../src/config/mailer.js', () => ({
  isMailConfigured: () => true,
  sendMail: async (message) => {
    sent.push(message);
    return { id: 'test' };
  }
}));

const { createApp } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const { clearTestDB, startTestDB, stopTestDB } = await import('./setup.js');

const app = createApp();
const payload = {
  name: 'Ayesha Khan',
  email: 'ayesha@example.pk',
  password: 'password123',
  role: 'donor',
  acceptTerms: true
};

function lastCode() {
  const message = sent.at(-1);
  return /\b(\d{6})\b/.exec(message.text)[1];
}

describe('Email verification & password reset', () => {
  beforeAll(async () => {
    env.requireEmailVerification = true;
    await startTestDB();
  });

  beforeEach(async () => {
    sent.length = 0;
    await clearTestDB();
  });

  afterAll(async () => {
    env.requireEmailVerification = false;
    await stopTestDB();
  });

  it('requires terms acceptance on signup', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ ...payload, acceptTerms: undefined });
    expect(res.status).toBe(400);
  });

  it('emails a code on signup, blocks the API until verified, then unlocks with the code', async () => {
    const signup = await request(app).post('/api/auth/signup').send(payload);
    expect(signup.status).toBe(201);
    expect(signup.body.requiresVerification).toBe(true);
    expect(signup.body.user.emailVerified).toBe(false);
    expect(signup.body.user.emailVerification).toBeUndefined();
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('ayesha@example.pk');

    const auth = { Authorization: `Bearer ${signup.body.token}` };

    // /me works while unverified, protected routes do not
    expect((await request(app).get('/api/auth/me').set(auth)).status).toBe(200);
    const blocked = await request(app).get('/api/notifications').set(auth);
    expect(blocked.status).toBe(403);
    expect(blocked.body.code).toBe('EMAIL_NOT_VERIFIED');

    // wrong code is rejected, correct one verifies
    const wrong = await request(app)
      .post('/api/auth/verify-email')
      .send({ email: payload.email, code: '000000' });
    expect(wrong.status).toBe(400);

    const ok = await request(app)
      .post('/api/auth/verify-email')
      .send({ email: payload.email, code: lastCode() });
    expect(ok.status).toBe(200);
    expect(ok.body.user.emailVerified).toBe(true);

    const allowed = await request(app).get('/api/notifications').set(auth);
    expect(allowed.status).not.toBe(403);
  });

  it('verifies via the emailed link token and enforces a resend cooldown', async () => {
    const signup = await request(app).post('/api/auth/signup').send(payload);
    const auth = { Authorization: `Bearer ${signup.body.token}` };

    const resend = await request(app).post('/api/auth/resend-verification').set(auth);
    expect(resend.status).toBe(429);

    const token = /token=([a-f0-9]{64})/.exec(sent[0].text)[1];
    const ok = await request(app)
      .post('/api/auth/verify-email')
      .send({ email: payload.email, token });
    expect(ok.status).toBe(200);

    const user = await User.findOne({ email: payload.email });
    expect(user.emailVerified).toBe(true);
  });

  it('resets a forgotten password with an emailed code', async () => {
    await request(app).post('/api/auth/signup').send(payload);
    sent.length = 0;

    const forgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: payload.email });
    expect(forgot.status).toBe(200);
    expect(sent).toHaveLength(1);

    // Unknown emails get the same answer and no email
    const unknown = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'nobody@example.pk' });
    expect(unknown.status).toBe(200);
    expect(sent).toHaveLength(1);

    const reset = await request(app).post('/api/auth/reset-password').send({
      email: payload.email,
      code: lastCode(),
      password: 'brandNewPass1'
    });
    expect(reset.status).toBe(200);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: payload.email, password: 'brandNewPass1' });
    expect(login.status).toBe(200);
    expect(login.body.requiresVerification).toBe(false);
  });
});
