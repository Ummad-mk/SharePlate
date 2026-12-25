import { env } from '../config/env.js';

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const BRAND = '#0B3B2E';
const ACCENT = '#D14111';

function layout({ title, intro, code, ctaLabel, ctaUrl, footer }) {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;background:#FBF9F5;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#121815;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px;">
      <tr><td align="center">
        <table role="presentation" width="520" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #E5DFD5;border-radius:14px;overflow:hidden;">
          <tr><td style="background:${BRAND};padding:22px 28px;color:#FBF9F5;font-size:20px;font-weight:700;letter-spacing:.2px;">SharePlate</td></tr>
          <tr><td style="padding:28px;">
            <h1 style="margin:0 0 12px;font-size:22px;color:${BRAND};">${title}</h1>
            <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#26332D;">${intro}</p>
            <p style="margin:0 0 8px;font-size:13px;color:#52605A;">Your 6-digit code</p>
            <div style="font-size:34px;letter-spacing:10px;font-weight:700;color:${BRAND};background:#F2EDE4;border-radius:10px;padding:14px 0;text-align:center;">${code}</div>
            <p style="margin:24px 0 12px;font-size:14px;color:#26332D;">Or tap the button to continue:</p>
            <a href="${ctaUrl}" style="display:inline-block;background:${ACCENT};color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:9px;">${ctaLabel}</a>
            <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#52605A;">${footer}<br/>If the button does not work, paste this link into your browser:<br/><span style="word-break:break-all;color:${BRAND};">${ctaUrl}</span></p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

export function buildVerificationEmail({ name, code, token, email }) {
  const url = `${env.clientUrl}/verify-email?token=${token}&email=${encodeURIComponent(email)}`;
  return {
    subject: `Your SharePlate verification code: ${code}`,
    text: `Hi ${name},\n\nWelcome to SharePlate! Your verification code is ${code}.\nOr verify instantly with this link: ${url}\n\nThis code expires in 30 minutes. If you did not create an account, you can ignore this email.`,
    html: layout({
      title: 'Verify your email address',
      intro: `Hi ${escapeHtml(name)}, welcome to SharePlate! Confirm your email address to activate your account and start rescuing food.`,
      code,
      ctaLabel: 'Verify my email',
      ctaUrl: url,
      footer: 'This code and link expire in 30 minutes. If you did not create a SharePlate account, you can safely ignore this email.'
    })
  };
}

export function buildPasswordResetEmail({ name, code, token, email }) {
  const url = `${env.clientUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
  return {
    subject: `Reset your SharePlate password (code ${code})`,
    text: `Hi ${name},\n\nUse this code to reset your SharePlate password: ${code}\nOr open this link: ${url}\n\nThis code expires in 30 minutes. If you did not request a reset, you can ignore this email.`,
    html: layout({
      title: 'Reset your password',
      intro: `Hi ${escapeHtml(name)}, we received a request to reset your SharePlate password.`,
      code,
      ctaLabel: 'Choose a new password',
      ctaUrl: url,
      footer: 'This code and link expire in 30 minutes. If you did not request a password reset, you can safely ignore this email.'
    })
  };
}
