import nodemailer from 'nodemailer';
import { env } from './env.js';

const { smtp, mail } = env;
const hasSmtp = Boolean(smtp.host && smtp.user && smtp.pass);

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      auth: { user: smtp.user, pass: smtp.pass }
    })
  : null;

function parseFrom(from) {
  const match = /^(.*)<(.+)>$/.exec(from.trim());
  if (match) return { name: match[1].trim().replace(/^"|"$/g, ''), email: match[2].trim() };
  return { name: 'SharePlate', email: from.trim() };
}

async function sendViaResend({ to, subject, text, html }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${mail.resendApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ from: mail.from, to: [to], subject, text, html })
  });
  if (!res.ok) {
    throw new Error(`Resend error ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

async function sendViaBrevo({ to, subject, text, html }) {
  const sender = parseFrom(mail.from);
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': mail.brevoApiKey,
      'Content-Type': 'application/json',
      accept: 'application/json'
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html
    })
  });
  if (!res.ok) {
    throw new Error(`Brevo error ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

export const isMailConfigured = () => mail.configured;

/**
 * Sends an email through the first configured provider:
 * Resend (HTTP) -> Brevo (HTTP) -> SMTP. HTTP providers are preferred because
 * many PaaS hosts (including Render's free tier) block outbound SMTP ports.
 */
export async function sendMail({ to, subject, text, html }) {
  if (!to) return { skipped: true };
  const safeSubject = String(subject || '').replace(/[\r\n]+/g, ' ').trim();
  if (mail.resendApiKey) return sendViaResend({ to, subject: safeSubject, text, html });
  if (mail.brevoApiKey) return sendViaBrevo({ to, subject: safeSubject, text, html });
  if (transporter) return transporter.sendMail({ from: mail.from, to, subject: safeSubject, text, html });
  return { skipped: true };
}
