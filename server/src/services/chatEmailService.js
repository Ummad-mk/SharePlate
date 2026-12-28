import { env } from '../config/env.js';
import { sendMail } from '../config/mailer.js';
import { User } from '../models/User.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sends a non-blocking email notification to the recipient of a private chat message
 * with a direct link to open the thread and reply.
 */
export async function notifyMessageRecipientByEmail({
  recipientId,
  senderName,
  contextLabel,
  messageText,
  link
}) {
  if (!recipientId) return;
  try {
    const recipient = await User.findById(recipientId).select('email name').lean();
    if (!recipient?.email) return;

    const baseUrl = String(env.clientUrl || 'https://shareplate.online').replace(/\/$/, '');
    const replyUrl = `${baseUrl}${link}`;
    const preview = String(messageText || '').trim().slice(0, 220);
    const safeSender = escapeHtml(senderName || 'Someone on SharePlate');
    const safeContext = escapeHtml(contextLabel || 'your listing');
    const safePreview = escapeHtml(preview);
    const safeName = escapeHtml(recipient.name?.split(' ')[0] || 'there');

    await sendMail({
      to: recipient.email,
      subject: `New message from ${senderName || 'SharePlate User'} about ${contextLabel || 'SharePlate'}`,
      text: [
        `Assalam-o-Alaikum ${recipient.name?.split(' ')[0] || 'there'},`,
        '',
        `${senderName || 'A SharePlate user'} sent you a private message about ${contextLabel || 'your listing'}:`,
        '',
        `"${preview}"`,
        '',
        `Open the chat to reply: ${replyUrl}`,
        '',
        '— SharePlate Lahore'
      ].join('\n'),
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #FBF9F5; border: 1px solid #DDD2C0; border-radius: 12px; overflow: hidden;">
          <div style="background: #0B3B2E; color: #FFFDF8; padding: 18px 24px;">
            <strong style="font-size: 18px;">Share<span style="color: #E05C2E;">Plate</span></strong>
            <div style="font-size: 12px; color: #C7DCD5; margin-top: 2px;">Private Message Notification</div>
          </div>
          <div style="padding: 24px; color: #1A2E28;">
            <p style="margin: 0 0 12px; font-size: 15px;">Assalam-o-Alaikum ${safeName},</p>
            <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.5;">
              <strong>${safeSender}</strong> sent you a private message about <strong>${safeContext}</strong>:
            </p>
            <blockquote style="margin: 0 0 20px; padding: 12px 16px; background: #FFFFFF; border-left: 3px solid #D94616; border-radius: 6px; font-size: 14px; color: #243A34; line-height: 1.5;">
              ${safePreview}
            </blockquote>
            <a href="${replyUrl}" style="display: inline-block; background: #D94616; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px; padding: 10px 20px; border-radius: 999px;">
              Reply to message &rarr;
            </a>
            <p style="margin: 20px 0 0; font-size: 12px; color: #5C6F69;">
              If the button does not work, open: <a href="${replyUrl}" style="color: #0B3B2E;">${replyUrl}</a>
            </p>
          </div>
        </div>
      `
    });
  } catch (err) {
    console.error('[chat-email] failed to notify recipient:', err?.message || err);
  }
}
