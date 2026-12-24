import {
  ALLOWED_EVENTS,
  EMAIL_RE,
  buildMixMartEmail,
  clampText,
  getTransporter,
  isRateLimited,
  type EmailEventType,
} from '../server/mailer.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (isRateLimited(ip)) {
    res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
    return;
  }

  const smtp = getTransporter();
  if (!smtp) {
    res.status(503).json({ ok: false, error: 'Email service is not configured yet on the server.' });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const event = clampText(body.event, 48) as EmailEventType;
  const isAdminAlert =
    event === 'admin_order_alert' ||
    event === 'admin_ticket_alert' ||
    event === 'buyer_ticket_reply';
  const rawTo = isAdminAlert ? smtp.fromAddress : clampText(body.to, 180);

  if (!ALLOWED_EVENTS.has(event)) {
    res.status(400).json({ ok: false, error: 'Invalid notification type.' });
    return;
  }
  if (!EMAIL_RE.test(rawTo)) {
    res.status(400).json({ ok: false, error: 'Invalid recipient email address.' });
    return;
  }

  try {
    const { mailSubject, html, plainText } = buildMixMartEmail(event, body);
    await smtp.transporter.sendMail({
      from: `"MixMart" <${smtp.fromAddress}>`,
      to: rawTo,
      subject: mailSubject,
      text: plainText,
      html,
    });
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Email send error:', err instanceof Error ? err.message : 'Unknown error');
    res.status(502).json({ ok: false, error: 'Unable to send email notification right now.' });
  }
}
