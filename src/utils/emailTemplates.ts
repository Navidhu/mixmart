import {
  THEME_PRESETS,
  type OrderStatus,
  type PaymentDetailsConfig,
  type ThemeId,
} from '../data/storeData';

export type EmailTemplateKind = 'order_received' | 'order_status' | 'ticket_reply' | 'welcome_otp';

export interface EmailRenderContext {
  storeName: string;
  theme: ThemeId;
  discordUrl: string;
  paymentDetails: PaymentDetailsConfig;
  buyerName?: string;
  buyerEmail: string;
  orderId?: string;
  orderStatus?: OrderStatus;
  itemsSummary?: string;
  totalLkr?: number;
  discountLkr?: number;
  redeemCode?: string;
  paymentMethod?: string;
  adminNote?: string;
  ticketId?: string;
  ticketSubject?: string;
  replyMessage?: string;
  otpCode?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function baseEmailLayout(opts: {
  storeName: string;
  accentHex: string;
  accentInk: string;
  kicker: string;
  title: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaHref?: string;
}): string {
  const { storeName, accentHex, accentInk, kicker, title, bodyHtml, ctaLabel, ctaHref } = opts;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(title)} — ${escapeHtml(storeName)}</title>
</head>
<body style="margin:0;padding:0;background:#0b0c0e;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#eceef2;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0b0c0e;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background:#131519;border:1px solid #25272f;border-top:3px solid ${accentHex};">
          <tr>
            <td style="padding:22px 28px;border-bottom:1px solid #25272f;background:#0f1013;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="font-size:18px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#eceef2;">
                    ${escapeHtml(storeName)}
                  </td>
                  <td align="right" style="font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:${accentHex};">
                    ${escapeHtml(kicker)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <div style="display:inline-block;padding:4px 10px;background:${accentHex};color:${accentInk};font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;margin-bottom:14px;">
                ${escapeHtml(kicker)}
              </div>
              <h1 style="margin:0 0 14px;font-size:22px;line-height:1.25;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#eceef2;">
                ${escapeHtml(title)}
              </h1>
              <div style="font-size:14px;line-height:1.6;color:#b2b8c6;">
                ${bodyHtml}
              </div>
              ${
                ctaLabel && ctaHref
                  ? `<div style="margin-top:24px;">
                      <a href="${escapeHtml(ctaHref)}" style="display:inline-block;padding:12px 24px;background:${accentHex};color:${accentInk};text-decoration:none;font-size:12px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;">
                        ${escapeHtml(ctaLabel)}
                      </a>
                    </div>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;border-top:1px solid #25272f;background:#0f1013;font-size:11px;color:#7f8696;">
              <div style="margin-bottom:6px;">© 2026 ${escapeHtml(storeName)}. All rights reserved.</div>
              <div style="letter-spacing:0.12em;text-transform:uppercase;font-size:10px;">
                Powered by <span style="color:${accentHex};font-weight:700;">Navidhu</span>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildStyledEmail(
  template: EmailTemplateKind,
  ctx: EmailRenderContext,
): { subject: string; html: string } {
  const preset = THEME_PRESETS[ctx.theme] ?? THEME_PRESETS.lime;
  const accentHex = preset.hex;
  const accentInk = `rgb(${preset.inkRgb})`;
  const storeName = ctx.storeName || 'MixMart';

  if (template === 'order_received') {
    const id = ctx.orderId ?? 'MM-100001';
    const total = (ctx.totalLkr ?? 2000).toLocaleString('en-US');
    const payLabel =
      ctx.paymentMethod === 'ezcash'
        ? `Ez Cash (${ctx.paymentDetails.ezCash.number})`
        : ctx.paymentMethod === 'bank'
          ? `${ctx.paymentDetails.bank.bankName} — ${ctx.paymentDetails.bank.accountNumber}`
          : ctx.paymentDetails.customMethods?.find((m) => m.id === ctx.paymentMethod)?.name ??
            (ctx.paymentMethod || 'Payment');
    const discountRow =
      ctx.discountLkr && ctx.discountLkr > 0
        ? `<tr>
            <td style="padding:8px 0;color:#949aa6;font-size:12px;">Promo (${escapeHtml(ctx.redeemCode ?? '')})</td>
            <td align="right" style="padding:8px 0;color:#22c55e;font-size:12px;font-weight:700;">- ${ctx.discountLkr.toLocaleString('en-US')} LKR</td>
          </tr>`
        : '';

    return {
      subject: `[${storeName}] Order ${id} received — Pending Verification`,
      html: baseEmailLayout({
        storeName,
        accentHex,
        accentInk,
        kicker: 'Order Received',
        title: `Order ${id} Confirmed`,
        bodyHtml: `
          <p style="margin:0 0 14px;">Hi <strong style="color:#eceef2;">${escapeHtml(ctx.buyerName ?? ctx.buyerEmail)}</strong>, we received your order and attached payment receipt. Our team will verify it shortly.</p>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0f1013;border:1px solid #25272f;padding:14px 16px;margin:16px 0;">
            <tr>
              <td style="padding:8px 0;color:#949aa6;font-size:12px;">Items</td>
              <td align="right" style="padding:8px 0;color:#eceef2;font-size:12px;font-weight:600;">${escapeHtml(ctx.itemsSummary ?? '1× Discord Server Boost (3 Month)')}</td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#949aa6;font-size:12px;">Payment Method</td>
              <td align="right" style="padding:8px 0;color:#eceef2;font-size:12px;">${escapeHtml(payLabel)}</td>
            </tr>
            ${discountRow}
            <tr style="border-top:1px solid #25272f;">
              <td style="padding:10px 0 4px;color:#eceef2;font-size:13px;font-weight:700;text-transform:uppercase;">Total Paid</td>
              <td align="right" style="padding:10px 0 4px;color:${accentHex};font-size:16px;font-weight:800;">${total} LKR</td>
            </tr>
          </table>
          <p style="margin:0;">Need faster assistance? Join our Discord server and share your Order ID <strong style="color:#eceef2;">${escapeHtml(id)}</strong>.</p>
        `,
        ctaLabel: 'Open Discord Support',
        ctaHref: ctx.discordUrl,
      }),
    };
  }

  if (template === 'order_status') {
    const id = ctx.orderId ?? 'MM-100001';
    const status = ctx.orderStatus ?? 'Completed';
    return {
      subject: `[${storeName}] Order ${id} update: ${status}`,
      html: baseEmailLayout({
        storeName,
        accentHex,
        accentInk,
        kicker: status,
        title: `Order ${id} is now ${status}`,
        bodyHtml: `
          <p style="margin:0 0 14px;">Hi <strong style="color:#eceef2;">${escapeHtml(ctx.buyerName ?? ctx.buyerEmail)}</strong>, the status of your order <strong style="color:#eceef2;">${escapeHtml(id)}</strong> has been updated.</p>
          <div style="background:#0f1013;border:1px solid ${accentHex};padding:14px 16px;margin:16px 0;">
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.14em;color:#949aa6;margin-bottom:4px;">Current Status</div>
            <div style="font-size:16px;font-weight:800;text-transform:uppercase;color:${accentHex};">${escapeHtml(status)}</div>
            ${
              ctx.adminNote
                ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid #25272f;font-size:13px;color:#eceef2;"><strong>Staff Note:</strong> ${escapeHtml(ctx.adminNote)}</div>`
                : ''
            }
          </div>
          <p style="margin:0;">Thank you for shopping with ${escapeHtml(storeName)}!</p>
        `,
        ctaLabel: 'Join Our Discord',
        ctaHref: ctx.discordUrl,
      }),
    };
  }

  if (template === 'ticket_reply') {
    const tid = ctx.ticketId ?? 'TK-1024';
    const subj = ctx.ticketSubject ?? 'Support Ticket';
    return {
      subject: `[${storeName}] New reply on ticket ${tid}`,
      html: baseEmailLayout({
        storeName,
        accentHex,
        accentInk,
        kicker: 'Support Reply',
        title: `Reply on ${tid}`,
        bodyHtml: `
          <p style="margin:0 0 12px;">Our team replied to your ticket <strong style="color:#eceef2;">${escapeHtml(subj)}</strong>:</p>
          <div style="background:#0f1013;border-left:3px solid ${accentHex};padding:14px 16px;margin:14px 0;color:#eceef2;font-size:14px;">
            ${escapeHtml(ctx.replyMessage ?? 'Your order has been verified. Please check your Discord ticket for delivery details.')}
          </div>
          <p style="margin:0;">Log in to your Orders &amp; Tickets dashboard anytime to reply back.</p>
        `,
        ctaLabel: 'Open Discord Server',
        ctaHref: ctx.discordUrl,
      }),
    };
  }

  const otp = ctx.otpCode ?? '482910';
  return {
    subject: `[${storeName}] Your verification code: ${otp}`,
    html: baseEmailLayout({
      storeName,
      accentHex,
      accentInk,
      kicker: 'Account Verification',
      title: 'Verify Your Email',
      bodyHtml: `
        <p style="margin:0 0 14px;">Use this one-time verification code to access your <strong style="color:#eceef2;">${escapeHtml(storeName)}</strong> account:</p>
        <div style="background:#0f1013;border:1px solid ${accentHex};padding:18px;text-align:center;margin:16px 0;">
          <span style="font-size:32px;font-weight:800;letter-spacing:0.35em;color:${accentHex};">${escapeHtml(otp)}</span>
        </div>
        <p style="margin:0;font-size:12px;color:#7f8696;">If you did not request this code, you can safely ignore this email.</p>
      `,
      ctaLabel: 'Visit MixMart Discord',
      ctaHref: ctx.discordUrl,
    }),
  };
}
