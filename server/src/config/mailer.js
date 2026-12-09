import nodemailer from 'nodemailer';
import { env } from './env.js';

const hasSmtp = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass
      }
    })
  : null;

export async function sendMail({ to, subject, text, html }) {
  if (!transporter || !to) {
    return { skipped: true };
  }
  return transporter.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html
  });
}
