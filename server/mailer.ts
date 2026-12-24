import crypto from 'crypto';
import nodemailer from 'nodemailer';

export type EmailEventType =
  | 'order_confirmation'
  | 'order_completed'
  | 'order_status'
  | 'delivery_sent'
  | 'expiry_reminder'
  | 'ticket_created'
  | 'ticket_reply'
  | 'buyer_ticket_reply'
  | 'admin_order_alert'
  | 'admin_ticket_alert';

export const ALLOWED_EVENTS = new Set<EmailEventType>([
  'order_confirmation',
  'order_completed',
  'order_status',
  'delivery_sent',
  'expiry_reminder',
  'ticket_created',
  'ticket_reply',
  'buyer_ticket_reply',
  'admin_order_alert',
  'admin_ticket_alert',
]);

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function escapeHtml(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function clampText(raw: unknown, maxLen: number): string {
  return String(raw ?? '').trim().slice(0, maxLen);
}

// Simple in-memory sliding-window rate limiter per IP
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 18;

export function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

export function readSmtpCredentials() {
  const user = (
    process.env.SMTP_USER ||
    process.env.GMAIL_USER ||
    process.env.EMAIL_USER ||
    process.env.SMTP_EMAIL ||
    ''
  ).trim();
  const pass = (
    process.env.SMTP_PASS ||
    process.env.GMAIL_PASS ||
    process.env.EMAIL_PASS ||
    process.env.SMTP_PASSWORD ||
    ''
  ).replace(/\s+/g, ''); // Gmail app passwords are shown with spaces; strip them
  return { user, pass };
}

export function getTransporter() {
  const { user, pass } = readSmtpCredentials();
  if (!user || !pass) return null;

  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;

  return {
    fromAddress: user,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    }),
  };
}

function buildInvoiceTableHtml(opts: {
  orderId: string;
  orderDate: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  discordUser: string;
  itemsSummary: string;
  subtotalLkr: string;
  discountLkr: string;
  redeemCode: string;
  totalLkr: string;
  paymentMethod: string;
  receiptName: string;
  paidBadge: string;
  paidColor: string;
  expiryDate: string;
  durationLabel: string;
}) {
  const rawItems = opts.itemsSummary
    .split(/,\s*(?=\d+\s*[×xX]\s)/)
    .map((p) => p.trim())
    .filter(Boolean);
  const itemRows = (rawItems.length > 0 ? rawItems : [opts.itemsSummary || 'MixMart Digital Order'])
    .map((item) => {
      const m = item.match(/^(\d+)\s*[×xX]\s*(.+)$/);
      const qty = m ? escapeHtml(m[1]) : '1';
      const label = escapeHtml(m ? m[2].trim() : item);
      return `<tr>
        <td style="padding:10px 12px;border-bottom:1px solid #242938;color:#eceef2;font-size:13px;">${label}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #242938;color:#9aa2b2;font-family:monospace;font-size:13px;text-align:center;">${qty}</td>
      </tr>`;
    })
    .join('');

  return `
  <div style="background:#12151e;border:1px solid #2b3040;border-top:2px solid #b4e600;margin:18px 0;overflow:hidden;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-bottom:1px solid #242938;background:#161a24;">
      <tr>
        <td style="padding:12px 14px;">
          <div style="font-family:monospace;font-size:10px;letter-spacing:0.16em;color:#8c95a6;text-transform:uppercase;">Invoice #</div>
          <div style="font-family:monospace;font-size:15px;font-weight:800;color:#ffffff;margin-top:2px;">${opts.orderId || 'MIXMART'}</div>
        </td>
        <td style="padding:12px 14px;text-align:right;">
          <span style="display:inline-block;background:${opts.paidColor};color:#0b0f00;font-family:monospace;font-size:10px;font-weight:800;letter-spacing:0.14em;padding:4px 9px;text-transform:uppercase;">${opts.paidBadge}</span>
          ${opts.orderDate ? `<div style="font-family:monospace;font-size:11px;color:#8c95a6;margin-top:4px;">${opts.orderDate}</div>` : ''}
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-bottom:1px solid #242938;">
      <tr>
        <td style="padding:11px 14px;font-size:12px;color:#9aa2b2;vertical-align:top;width:55%;">
          <div style="font-family:monospace;font-size:10px;letter-spacing:0.14em;color:#b4e600;text-transform:uppercase;margin-bottom:4px;">Billed To</div>
          <div style="color:#ffffff;font-weight:600;">${opts.buyerName}</div>
          ${opts.buyerEmail ? `<div>${opts.buyerEmail}</div>` : ''}
          ${opts.buyerPhone ? `<div>${opts.buyerPhone}</div>` : ''}
          ${opts.discordUser ? `<div>Discord: ${opts.discordUser}</div>` : ''}
        </td>
        <td style="padding:11px 14px;font-size:12px;color:#9aa2b2;vertical-align:top;text-align:right;">
          <div style="font-family:monospace;font-size:10px;letter-spacing:0.14em;color:#b4e600;text-transform:uppercase;margin-bottom:4px;">Payment</div>
          ${opts.paymentMethod ? `<div style="color:#eceef2;font-weight:600;">${opts.paymentMethod}</div>` : ''}
          ${opts.receiptName ? `<div style="font-size:11px;word-break:break-word;margin-top:2px;">Slip: ${opts.receiptName}</div>` : ''}
          ${opts.durationLabel ? `<div style="font-size:11px;color:#38bdf8;margin-top:4px;">Plan: ${opts.durationLabel}</div>` : ''}
          ${opts.expiryDate ? `<div style="font-size:11px;color:#facc15;margin-top:2px;">Valid until: ${opts.expiryDate}</div>` : ''}
        </td>
      </tr>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
      <thead>
        <tr style="background:#161a24;">
          <th style="padding:9px 12px;font-family:monospace;font-size:10px;letter-spacing:0.14em;color:#8c95a6;text-transform:uppercase;text-align:left;border-bottom:1px solid #242938;">Item / Plan</th>
          <th style="padding:9px 12px;font-family:monospace;font-size:10px;letter-spacing:0.14em;color:#8c95a6;text-transform:uppercase;text-align:center;border-bottom:1px solid #242938;width:54px;">Qty</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#161a24;">
      ${opts.subtotalLkr ? `<tr><td style="padding:8px 14px 2px;font-size:12px;color:#9aa2b2;text-align:right;">Subtotal:</td><td style="padding:8px 14px 2px;font-family:monospace;font-size:12px;color:#eceef2;text-align:right;width:130px;">${opts.subtotalLkr}</td></tr>` : ''}
      ${opts.discountLkr ? `<tr><td style="padding:2px 14px;font-size:12px;color:#22c55e;text-align:right;">Promo ${opts.redeemCode ? `(${opts.redeemCode})` : ''}:</td><td style="padding:2px 14px;font-family:monospace;font-size:12px;color:#22c55e;text-align:right;width:130px;">- ${opts.discountLkr}</td></tr>` : ''}
      <tr>
        <td style="padding:10px 14px 12px;font-family:monospace;font-size:13px;font-weight:700;color:#ffffff;text-align:right;text-transform:uppercase;">Grand Total:</td>
        <td style="padding:10px 14px 12px;font-family:monospace;font-size:15px;font-weight:800;color:#b4e600;text-align:right;width:130px;">${opts.totalLkr || '—'}</td>
      </tr>
    </table>
  </div>`;
}

export function buildMixMartEmail(event: EmailEventType, payload: Record<string, unknown>) {
  const orderId = escapeHtml(clampText(payload.orderId, 48));
  const orderDate = escapeHtml(clampText(payload.orderDate, 40));
  const ticketId = escapeHtml(clampText(payload.ticketId, 48));
  const buyerName = escapeHtml(clampText(payload.buyerName, 120) || 'Customer');
  const buyerEmail = escapeHtml(clampText(payload.buyerEmail || payload.to, 180));
  const buyerPhone = escapeHtml(clampText(payload.buyerPhone, 40));
  const discordUser = escapeHtml(clampText(payload.discordUser, 80));
  const rawItemsSummary = clampText(payload.itemsSummary, 600);
  const itemsSummary = escapeHtml(rawItemsSummary);
  const subtotalLkr = escapeHtml(clampText(payload.subtotalLkr, 64));
  const discountLkr = escapeHtml(clampText(payload.discountLkr, 64));
  const redeemCode = escapeHtml(clampText(payload.redeemCode, 40));
  const totalLkr = escapeHtml(clampText(payload.totalLkr, 64));
  const paymentMethod = escapeHtml(clampText(payload.paymentMethod, 64));
  const receiptName = escapeHtml(clampText(payload.receiptName, 200));
  const status = escapeHtml(clampText(payload.status, 48));
  const note = escapeHtml(clampText(payload.note, 600));
  const subjectText = escapeHtml(clampText(payload.subject, 160));
  const messageText = escapeHtml(clampText(payload.message, 1000));
  const deliveryLabel = escapeHtml(clampText(payload.deliveryLabel, 140));
  const expiryDate = escapeHtml(clampText(payload.expiryDate, 40));
  const durationLabel = escapeHtml(clampText(payload.durationLabel, 64));
  const daysRemainingRaw = Number(payload.daysRemaining);
  const daysRemainingText = Number.isFinite(daysRemainingRaw)
    ? daysRemainingRaw < 0
      ? `Expired ${Math.abs(daysRemainingRaw)} day(s) ago`
      : daysRemainingRaw === 0
        ? 'Expires today'
        : `${daysRemainingRaw} day(s) remaining`
    : '';
  const showPoweredBy = payload.showPoweredBy !== false;
  const storeName = escapeHtml(clampText(payload.storeName, 60) || 'MixMart');
  const appUrlRaw = String(process.env.APP_URL || '').trim();
  const safeAppUrl = /^https?:\/\/[^\s"'<>]+$/.test(appUrlRaw) ? escapeHtml(appUrlRaw) : '';

  let mailSubject = `${storeName} Update`;
  let badge = 'SYSTEM NOTICE';
  let heading = `${storeName} Notification`;
  let bodyRows = '';

  switch (event) {
    case 'order_confirmation':
      mailSubject = `Invoice & Order Received: ${orderId || storeName} — Pending Verification`;
      badge = 'INVOICE · PENDING';
      heading = `Thanks for your order, ${buyerName}!`;
      bodyRows = `
        <p style="margin:0 0 12px;color:#c9cfdb;font-size:14px;line-height:1.6;">
          We received your order and payment receipt. Here is your invoice summary. Once our team verifies your transfer, your digital item will arrive inside your private <strong>Order Chat</strong> and we will email your completed receipt.
        </p>
        ${buildInvoiceTableHtml({
          orderId,
          orderDate,
          buyerName,
          buyerEmail,
          buyerPhone,
          discordUser,
          itemsSummary: rawItemsSummary,
          subtotalLkr,
          discountLkr,
          redeemCode,
          totalLkr,
          paymentMethod,
          receiptName,
          paidBadge: 'Pending Check',
          paidColor: '#facc15',
          expiryDate,
          durationLabel,
        })}
        ${safeAppUrl ? `<div style="text-align:center;margin:18px 0 4px;"><a href="${safeAppUrl}" style="display:inline-block;background:#b4e600;color:#0d1200;font-family:monospace;font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;padding:11px 22px;text-decoration:none;">Track Order &amp; Chat</a></div>` : ''}`;
      break;

    case 'order_completed':
      mailSubject = `Order Completed & Official Receipt: ${orderId || storeName}`;
      badge = 'PAID · COMPLETED';
      heading = `Order ${orderId} Completed!`;
      bodyRows = `
        <p style="margin:0 0 12px;color:#c9cfdb;font-size:14px;line-height:1.6;">
          Great news, <strong>${buyerName}</strong>! Your payment has been verified and your order is now marked <strong style="color:#b4e600;">Completed</strong>. Keep this official invoice for warranty and support.
        </p>
        ${buildInvoiceTableHtml({
          orderId,
          orderDate,
          buyerName,
          buyerEmail,
          buyerPhone,
          discordUser,
          itemsSummary: rawItemsSummary,
          subtotalLkr,
          discountLkr,
          redeemCode,
          totalLkr,
          paymentMethod,
          receiptName,
          paidBadge: 'Paid & Completed',
          paidColor: '#b4e600',
          expiryDate,
          durationLabel,
        })}
        ${expiryDate ? `<div style="background:#121b26;border:1px solid #38bdf8;padding:12px 15px;margin:14px 0;font-size:13px;color:#d6e9f8;line-height:1.5;">
          <strong style="color:#38bdf8;">Warranty / Renewal Date:</strong> Your <strong>${durationLabel || 'subscription'}</strong> plan runs through <strong>${expiryDate}</strong>. We&apos;ll send you a friendly reminder before it ends.
        </div>` : ''}
        ${note ? `<div style="background:#151821;border:1px solid #2b3040;border-left:3px solid #b4e600;padding:12px 16px;margin:14px 0;color:#e5e8ef;font-size:13px;"><div style="font-size:10px;letter-spacing:0.14em;color:#b4e600;text-transform:uppercase;margin-bottom:4px;">Staff Note</div>${note}</div>` : ''}
        ${safeAppUrl ? `<div style="text-align:center;margin:18px 0 4px;"><a href="${safeAppUrl}" style="display:inline-block;background:#b4e600;color:#0d1200;font-family:monospace;font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;padding:11px 22px;text-decoration:none;">View Delivery in Dashboard</a></div>` : ''}`;
      break;

    case 'expiry_reminder':
      mailSubject = `Renewal Reminder: ${orderId || 'Your MixMart Plan'} ${daysRemainingText ? `(${daysRemainingText})` : 'Ending Soon'}`;
      badge = 'RENEWAL REMINDER';
      heading = `Your plan is ending soon`;
      bodyRows = `
        <p style="margin:0 0 14px;color:#c9cfdb;font-size:14px;line-height:1.6;">
          Hi <strong>${buyerName}</strong>, this is a friendly reminder that your ${storeName} subscription/warranty period is coming to an end soon.
        </p>
        <div style="background:#1b1710;border:1px solid #facc15;border-left:4px solid #facc15;padding:15px 17px;margin:16px 0;">
          <div style="font-family:monospace;font-size:11px;letter-spacing:0.14em;color:#facc15;text-transform:uppercase;margin-bottom:6px;">Subscription Status</div>
          <div style="font-size:14px;color:#ffffff;font-weight:700;margin-bottom:4px;">${itemsSummary || 'Subscription Plan'}</div>
          ${orderId ? `<div style="font-family:monospace;font-size:12px;color:#c9cfdb;">Order ID: ${orderId}</div>` : ''}
          ${durationLabel ? `<div style="font-size:12px;color:#c9cfdb;margin-top:2px;">Plan Duration: ${durationLabel}</div>` : ''}
          ${expiryDate ? `<div style="font-size:13px;color:#facc15;font-weight:700;margin-top:6px;">Expiry Date: ${expiryDate}${daysRemainingText ? ` · ${daysRemainingText}` : ''}</div>` : ''}
        </div>
        <p style="margin:0 0 14px;color:#c9cfdb;font-size:13px;line-height:1.6;">
          Want to continue without interruption? Renew directly on ${storeName} or open a ticket in our Discord server and our team will sort it out quickly.
        </p>
        ${safeAppUrl ? `<div style="text-align:center;margin:18px 0 4px;"><a href="${safeAppUrl}" style="display:inline-block;background:#b4e600;color:#0d1200;font-family:monospace;font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;padding:11px 22px;text-decoration:none;">Renew Now on ${storeName}</a></div>` : ''}`;
      break;

    case 'admin_order_alert':
      mailSubject = `[${storeName} Admin] New Order ${orderId} (${totalLkr || 'LKR'})`;
      badge = 'NEW ORDER ALERT';
      heading = `New order submitted: ${orderId}`;
      bodyRows = `
        <p style="margin:0 0 14px;color:#c9cfdb;font-size:14px;line-height:1.6;">
          A customer submitted a payment receipt for verification on ${storeName}.
        </p>
        <div style="background:#151821;border:1px solid #2b3040;border-left:3px solid #b4e600;padding:14px 16px;margin:16px 0;">
          <div style="font-size:13px;color:#ffffff;"><strong>Buyer:</strong> ${buyerName}</div>
          ${itemsSummary ? `<div style="font-size:13px;color:#e5e8ef;margin-top:4px;"><strong>Items:</strong> ${itemsSummary}</div>` : ''}
          ${totalLkr ? `<div style="font-size:13px;color:#b4e600;margin-top:4px;font-weight:700;"><strong>Amount:</strong> ${totalLkr}</div>` : ''}
          ${paymentMethod ? `<div style="font-size:12px;color:#9aa2b2;margin-top:4px;"><strong>Payment:</strong> ${paymentMethod}</div>` : ''}
          ${receiptName ? `<div style="font-size:12px;color:#9aa2b2;margin-top:4px;"><strong>Receipt:</strong> ${receiptName}</div>` : ''}
        </div>`;
      break;

    case 'order_status':
      mailSubject = `Order ${orderId} Updated: ${status}`;
      badge = 'ORDER STATUS';
      heading = `Order ${orderId} is now ${status}`;
      bodyRows = `
        <p style="margin:0 0 14px;color:#c9cfdb;font-size:14px;line-height:1.6;">
          Your ${storeName} order status has been updated to <strong style="color:#b4e600;">${status}</strong>.
        </p>
        ${note ? `<div style="background:#151821;border:1px solid #2b3040;border-left:3px solid #b4e600;padding:12px 16px;margin:14px 0;color:#e5e8ef;font-size:13px;"><div style="font-size:11px;letter-spacing:0.14em;color:#b4e600;text-transform:uppercase;margin-bottom:4px;">${storeName} Note</div>${note}</div>` : ''}`;
      break;

    case 'delivery_sent':
      mailSubject = `Your ${storeName} Delivery is Ready (${orderId})`;
      badge = 'DELIVERY READY';
      heading = `Digital Delivery Sent for ${orderId}`;
      bodyRows = `
        <p style="margin:0 0 14px;color:#c9cfdb;font-size:14px;line-height:1.6;">
          Good news! Our team has delivered <strong style="color:#ffffff;">${deliveryLabel || 'your order item'}</strong> to your private ${storeName} Order Chat.
        </p>
        <div style="background:#151821;border:1px solid #b4e600;padding:14px 16px;margin:16px 0;font-size:13px;color:#e5e8ef;line-height:1.6;">
          For your security, sensitive account details and codes are stored inside your ${storeName} <strong>Orders &rarr; View Delivery</strong> chat vault rather than sent in plain email.
        </div>
        ${note ? `<p style="margin:0 0 12px;color:#b8bfcc;font-size:13px;">${note}</p>` : ''}`;
      break;

    case 'ticket_created':
      mailSubject = `Support Ticket Opened: ${ticketId}`;
      badge = 'SUPPORT TICKET';
      heading = `We received your ticket (${ticketId})`;
      bodyRows = `
        <p style="margin:0 0 12px;color:#c9cfdb;font-size:14px;line-height:1.6;">
          Subject: <strong style="color:#ffffff;">${subjectText || 'Support Request'}</strong>
        </p>
        ${messageText ? `<div style="background:#151821;border:1px solid #2b3040;padding:12px 16px;margin:14px 0;color:#d6dce8;font-size:13px;white-space:pre-wrap;">${messageText}</div>` : ''}
        <p style="margin:0;color:#9aa2b2;font-size:12px;">Our team will reply inside your ${storeName} Customer Dashboard under My Tickets.</p>`;
      break;

    case 'admin_ticket_alert':
      mailSubject = `[${storeName} Admin] New Ticket ${ticketId}: ${subjectText}`;
      badge = 'NEW TICKET ALERT';
      heading = `Support Ticket ${ticketId}`;
      bodyRows = `
        <p style="margin:0 0 12px;color:#c9cfdb;font-size:14px;">From: <strong style="color:#ffffff;">${buyerName}</strong></p>
        <p style="margin:0 0 12px;color:#c9cfdb;font-size:14px;">Subject: <strong style="color:#b4e600;">${subjectText}</strong></p>
        ${messageText ? `<div style="background:#151821;border:1px solid #2b3040;padding:12px 16px;margin:14px 0;color:#e5e8ef;font-size:13px;white-space:pre-wrap;">${messageText}</div>` : ''}`;
      break;

    case 'buyer_ticket_reply':
      mailSubject = `[${storeName} Admin] Buyer Reply on Ticket ${ticketId}`;
      badge = 'TICKET REPLY';
      heading = `New reply on ${ticketId}`;
      bodyRows = `
        <p style="margin:0 0 12px;color:#c9cfdb;font-size:14px;">From: <strong style="color:#ffffff;">${buyerName}</strong></p>
        ${subjectText ? `<p style="margin:0 0 12px;color:#9aa2b2;font-size:13px;">Ticket: <strong style="color:#b4e600;">${subjectText}</strong></p>` : ''}
        <div style="background:#151821;border:1px solid #2b3040;border-left:3px solid #38bdf8;padding:14px 16px;margin:14px 0;color:#ffffff;font-size:14px;line-height:1.6;white-space:pre-wrap;">${messageText}</div>`;
      break;

    case 'ticket_reply':
      mailSubject = `New Staff Reply on Ticket ${ticketId}`;
      badge = 'STAFF REPLY';
      heading = `${storeName} replied to ${ticketId}`;
      bodyRows = `
        ${subjectText ? `<p style="margin:0 0 12px;color:#9aa2b2;font-size:13px;">Ticket: ${subjectText}</p>` : ''}
        <div style="background:#151821;border:1px solid #2b3040;border-left:3px solid #b4e600;padding:14px 16px;margin:14px 0;color:#ffffff;font-size:14px;line-height:1.6;white-space:pre-wrap;">${messageText}</div>`;
      break;
  }

  const poweredBySuffix = showPoweredBy
    ? ` &middot; Powered by <span style="color:#b4e600;font-weight:700;">Navidhu</span>`
    : '';

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#07080b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#eceef2;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#07080b;padding:28px 14px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#0e1016;border:1px solid #262b38;border-top:3px solid #b4e600;">
            <tr>
              <td style="padding:22px 26px;border-bottom:1px solid #202431;">
                <span style="display:inline-block;font-family:monospace;font-size:16px;font-weight:800;letter-spacing:0.18em;color:#ffffff;text-transform:uppercase;">${storeName}</span>
                <span style="float:right;display:inline-block;background:#b4e600;color:#0d1200;font-family:monospace;font-size:10px;font-weight:700;letter-spacing:0.14em;padding:4px 8px;">${badge}</span>
              </td>
            </tr>
            <tr>
              <td style="padding:26px;">
                <h1 style="margin:0 0 14px;font-family:monospace;font-size:20px;line-height:1.3;color:#ffffff;text-transform:uppercase;">${heading}</h1>
                ${bodyRows}
                <div style="margin-top:22px;padding-top:16px;border-top:1px solid #202431;font-size:12px;color:#8c95a6;">
                  Need help? Join our official Discord server: <a href="https://discord.gg/mixmart" style="color:#b4e600;text-decoration:none;">discord.gg/mixmart</a>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:14px 26px;background:#0a0b10;border-top:1px solid #1d212c;font-family:monospace;font-size:11px;color:#6c7484;text-align:center;">
                &copy; 2026 ${storeName}${poweredBySuffix}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const plainText = `${heading}\n\n${rawItemsSummary}\n${totalLkr ? `Total: ${totalLkr}\n` : ''}${expiryDate ? `Valid until: ${expiryDate}\n` : ''}${clampText(payload.message, 1000)}\n\nSupport Discord: https://discord.gg/mixmart`;

  return { mailSubject, html, plainText };
}



/* ---------------- Login OTP (stateless, signed) ---------------- */

const OTP_TTL_MS = 10 * 60 * 1000;

function otpSecret(): string {
  return process.env.OTP_SECRET?.trim() || readSmtpCredentials().pass;
}

function signOtp(email: string, code: string, exp: number): string {
  return crypto
    .createHmac('sha256', otpSecret())
    .update(`${email.trim().toLowerCase()}|${code}|${exp}`)
    .digest('hex');
}

function buildLoginCodeEmail(code: string) {
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#07080b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#eceef2;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#07080b;padding:28px 14px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#0e1016;border:1px solid #262b38;border-top:3px solid #b4e600;">
          <tr><td style="padding:22px 26px;border-bottom:1px solid #202431;">
            <span style="font-family:monospace;font-size:16px;font-weight:800;letter-spacing:0.18em;color:#ffffff;">MIXMART</span>
            <span style="float:right;background:#b4e600;color:#0d1200;font-family:monospace;font-size:10px;font-weight:700;letter-spacing:0.14em;padding:4px 8px;">ACCOUNT VERIFICATION</span>
          </td></tr>
          <tr><td style="padding:26px;">
            <h1 style="margin:0 0 14px;font-family:monospace;font-size:20px;color:#ffffff;text-transform:uppercase;">Verify your email</h1>
            <p style="margin:0 0 14px;color:#c9cfdb;font-size:14px;line-height:1.6;">Use this one-time code to sign in to your MixMart account. It expires in 10 minutes.</p>
            <div style="background:#151821;border:1px solid #b4e600;padding:18px;text-align:center;margin:16px 0;">
              <span style="font-family:monospace;font-size:32px;font-weight:800;letter-spacing:0.35em;color:#b4e600;">${code}</span>
            </div>
            <p style="margin:0;font-size:12px;color:#8c95a6;">If you did not request this code, you can safely ignore this email.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
  return {
    subject: `MixMart verification code: ${code}`,
    html,
    text: `Your MixMart verification code is ${code}. It expires in 10 minutes. If you did not request it, ignore this email.`,
  };
}

export interface ApiResult {
  status: number;
  json: Record<string, unknown>;
}

export async function handleRequestLoginCode(
  body: Record<string, unknown>,
  ip: string,
): Promise<ApiResult> {
  if (isRateLimited(`auth:${ip}`)) {
    return { status: 429, json: { ok: false, error: 'Too many requests. Please try again shortly.' } };
  }
  const smtp = getTransporter();
  if (!smtp) {
    return { status: 503, json: { ok: false, notConfigured: true, error: 'Email service is not configured.' } };
  }
  const email = clampText(body.email, 180).toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { status: 400, json: { ok: false, error: 'Enter a valid email address.' } };
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const exp = Date.now() + OTP_TTL_MS;
  const token = `${exp}.${signOtp(email, code, exp)}`;

  try {
    const mail = buildLoginCodeEmail(code);
    await smtp.transporter.sendMail({
      from: `"MixMart" <${smtp.fromAddress}>`,
      to: email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
    });
    return { status: 200, json: { ok: true, token } };
  } catch (err) {
    console.error('Login code send error:', err instanceof Error ? err.message : 'Unknown error');
    return { status: 502, json: { ok: false, error: 'Unable to send the verification email right now.' } };
  }
}

export function handleVerifyLoginCode(body: Record<string, unknown>, ip: string): ApiResult {
  if (isRateLimited(`auth:${ip}`)) {
    return { status: 429, json: { ok: false, error: 'Too many attempts. Please try again shortly.' } };
  }
  const email = clampText(body.email, 180).toLowerCase();
  const code = clampText(body.code, 12);
  const token = clampText(body.token, 200);
  const [expRaw, sig] = token.split('.');
  const exp = Number(expRaw);

  if (!EMAIL_RE.test(email) || !/^\d{6}$/.test(code) || !sig || !Number.isFinite(exp)) {
    return { status: 400, json: { ok: false, error: 'Invalid code.' } };
  }
  if (Date.now() > exp) {
    return { status: 400, json: { ok: false, error: 'This code has expired. Request a new one.' } };
  }
  const expected = Buffer.from(signOtp(email, code, exp));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) {
    return { status: 400, json: { ok: false, error: 'Incorrect code.' } };
  }
  return { status: 200, json: { ok: true } };
}
