import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const rawJwtSecret = process.env.JWT_SECRET || '';

if (nodeEnv === 'production' && !rawJwtSecret) {
  throw new Error('JWT_SECRET environment variable must be set in production.');
}

const fallbackJwtSecret = rawJwtSecret || crypto.randomBytes(32).toString('hex');

const mail = {
  resendApiKey: process.env.RESEND_API_KEY || '',
  brevoApiKey: process.env.BREVO_API_KEY || '',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'SharePlate <noreply@shareplate.online>'
  }
};

const mailConfigured = Boolean(
  mail.resendApiKey || mail.brevoApiKey || (mail.smtp.host && mail.smtp.user && mail.smtp.pass)
);

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shareplate',
  jwtSecret: fallbackJwtSecret,
  clientUrl,
  // Comma separated list of allowed browser origins (CLIENT_URL plus optional extras).
  corsOrigins: [
    ...new Set(
      [clientUrl, ...(process.env.CORS_ORIGINS || '').split(',')]
        .map((o) => o.trim().replace(/\/$/, ''))
        .filter(Boolean)
    )
  ],
  redisUrl: process.env.REDIS_URL || '',
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  adminEmails: [
    ...new Set(
      (process.env.ADMIN_EMAILS || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
    )
  ],
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || ''
  },
  smtp: mail.smtp,
  mail: {
    resendApiKey: mail.resendApiKey,
    brevoApiKey: mail.brevoApiKey,
    configured: mailConfigured,
    from: mail.smtp.from
  },
  /**
   * Email verification is enforced whenever an email provider is configured
   * (or when REQUIRE_EMAIL_VERIFICATION=true). Without a provider nobody could
   * ever receive a code, so we fall back to auto-verified accounts and warn.
   */
  requireEmailVerification:
    process.env.REQUIRE_EMAIL_VERIFICATION === 'true' ||
    (nodeEnv === 'production' && process.env.REQUIRE_EMAIL_VERIFICATION !== 'false') ||
    (process.env.REQUIRE_EMAIL_VERIFICATION !== 'false' && mailConfigured),
  allowDemoLogin:
    process.env.ALLOW_DEMO_LOGIN === 'true' && nodeEnv !== 'production'
};
