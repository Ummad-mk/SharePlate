import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { sendMail } from '../config/mailer.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { redactEmail } from '../utils/auditLog.js';

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(180),
  message: z.string().trim().min(5, 'Please include a short message').max(3000)
});

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getContactRecipient() {
  if (process.env.CONTACT_EMAIL?.trim()) return process.env.CONTACT_EMAIL.trim();
  if (env.adminEmails.length > 0) return env.adminEmails[0];
  const match = /<(.+)>/.exec(env.mail.from);
  return (match ? match[1] : env.mail.from).trim();
}

router.post('/', contactLimiter, validate(contactSchema), async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    const to = getContactRecipient();
    const safeName = String(name).replace(/[\r\n]+/g, ' ').trim();
    const subject = `SharePlate inquiry from ${safeName}`;
    const text = `New partnership / contact inquiry on SharePlate\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
    const html = `
      <div style="font-family: system-ui, -apple-system, sans-serif; line-height: 1.5; color: #1c1917;">
        <h2 style="margin: 0 0 12px;">New SharePlate Inquiry</h2>
        <p style="margin: 4px 0;"><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
        <hr style="border: 0; border-top: 1px solid #e7e5e4; margin: 16px 0;" />
        <p style="white-space: pre-wrap; margin: 0;">${escapeHtml(message)}</p>
      </div>
    `;

    const result = await sendMail({ to, subject, text, html });
    if (result?.skipped) {
      console.info('[contact] Mail provider not configured; inquiry received:', {
        email: redactEmail(email),
        to: redactEmail(to)
      });
    }

    return res.status(200).json({
      ok: true,
      delivered: !result?.skipped,
      message: 'Thank you for reaching out. A coordinator will contact you within 24 hours.'
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
