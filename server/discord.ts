import { clampText, isRateLimited } from './mailer.js';

const DISCORD_WEBHOOK_RE =
  /^https:\/\/(?:(?:canary|ptb)\.)?(?:discord|discordapp)\.com\/api\/webhooks\/\d+\/[A-Za-z0-9._-]+$/;
const IMAGE_DATA_URL_RE = /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/;
const SAFE_HTTPS_URL_RE = /^https?:\/\/[^\s"'<>]+$/;
const MAX_ATTACHMENT_BYTES = 4 * 1024 * 1024;
const DEFAULT_DISCORD_INVITE = 'https://discord.gg/mixmart';

function normalizeEnvUrl(raw: string | undefined): string {
  return (raw || '')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .trim()
    .replace(/\/+$/, '');
}

export function readDiscordWebhookUrl(): string | null {
  const candidates = [
    process.env.DISCORD_WEBHOOK_URL,
    process.env.DISCORD_ORDER_WEBHOOK_URL,
    process.env.DISCORD_WEBHOOK,
  ];
  for (const candidate of candidates) {
    const cleaned = normalizeEnvUrl(candidate);
    if (cleaned && DISCORD_WEBHOOK_RE.test(cleaned)) {
      return cleaned;
    }
  }
  return null;
}

function readPublicAppUrl(): string | null {
  const raw = normalizeEnvUrl(process.env.APP_URL);
  return raw && SAFE_HTTPS_URL_RE.test(raw) ? raw : null;
}

export interface DiscordOrderPayload {
  orderId?: unknown;
  date?: unknown;
  buyerName?: unknown;
  buyerEmail?: unknown;
  buyerPhone?: unknown;
  discordUser?: unknown;
  itemsSummary?: unknown;
  totalLkr?: unknown;
  discountLkr?: unknown;
  redeemCode?: unknown;
  paymentMethod?: unknown;
  note?: unknown;
  receiptName?: unknown;
  receiptType?: unknown;
  receiptPreviewUrl?: unknown;
}

function safeField(val: unknown, maxLen: number, fallback = '—'): string {
  const cleaned = clampText(val, maxLen).replace(/[@`]/g, (c) => (c === '@' ? '@\u200b' : "'"));
  return cleaned || fallback;
}

export function buildDiscordOrderMessage(
  body: DiscordOrderPayload,
  appUrl: string | null = readPublicAppUrl(),
) {
  const orderId = safeField(body.orderId, 48, 'UNKNOWN');
  const orderDate = safeField(body.date, 40, new Date().toLocaleDateString('en-US'));
  const paymentRaw = clampText(body.paymentMethod, 40);
  const paymentLabel =
    paymentRaw === 'ezcash'
      ? '📱 Ez Cash'
      : paymentRaw === 'bank'
        ? "🏦 People's Bank Transfer"
        : `💳 ${paymentRaw.toUpperCase()}`;
  const totalNum = Number(body.totalLkr);
  const totalLabel = Number.isFinite(totalNum)
    ? `${totalNum.toLocaleString('en-US')} LKR`
    : safeField(body.totalLkr, 40);
  const discountNum = Number(body.discountLkr);
  const redeemCode = safeField(body.redeemCode, 40, '');
  const buyerName = safeField(body.buyerName, 120);
  const buyerEmail = safeField(body.buyerEmail, 180);
  const buyerPhone = safeField(body.buyerPhone, 40);
  const discordUser = safeField(body.discordUser, 80, 'Not provided');
  const itemsSummary = safeField(body.itemsSummary, 900);
  const receiptName = safeField(body.receiptName, 200);
  const receiptType = safeField(body.receiptType, 100, 'image');
  const note = safeField(body.note, 500, '');

  const cleanPhoneDigits = buyerPhone.replace(/\D/g, '');
  const whatsappUrl =
    cleanPhoneDigits.length >= 9
      ? `https://wa.me/${cleanPhoneDigits.startsWith('0') ? `94${cleanPhoneDigits.slice(1)}` : cleanPhoneDigits}`
      : null;

  const quickLinks: string[] = [];
  if (appUrl) quickLinks.push(`[Open Admin Panel](${appUrl})`);
  if (whatsappUrl) quickLinks.push(`[WhatsApp Buyer](${whatsappUrl})`);
  quickLinks.push(`[Support Discord](${DEFAULT_DISCORD_INVITE})`);

  const fields: { name: string; value: string; inline: boolean }[] = [
    { name: 'Order ID', value: `**${orderId}**`, inline: true },
    { name: 'Total', value: `**${totalLabel}**`, inline: true },
    { name: 'Status', value: '⏳ Pending Verification', inline: true },
    { name: 'Payment Method', value: paymentLabel, inline: true },
    { name: 'Order Date', value: orderDate, inline: true },
    {
      name: 'Promo / Discount',
      value:
        redeemCode && Number.isFinite(discountNum) && discountNum > 0
          ? `${redeemCode} (-${discountNum.toLocaleString('en-US')} LKR)`
          : 'None',
      inline: true,
    },
    { name: 'Ordered Items', value: itemsSummary, inline: false },
    { name: 'Buyer Name', value: buyerName, inline: true },
    { name: 'Email', value: buyerEmail, inline: true },
    { name: 'Phone / WhatsApp', value: buyerPhone, inline: true },
    { name: 'Discord Username', value: discordUser, inline: true },
    { name: 'Receipt File', value: `${receiptName} (${receiptType})`, inline: true },
  ];

  if (note) {
    fields.push({ name: 'Buyer Note', value: note, inline: false });
  }

  fields.push({
    name: 'Quick Actions',
    value: quickLinks.join('  •  '),
    inline: false,
  });

  const embed: Record<string, unknown> = {
    author: { name: 'MixMart Store · New Order Alert' },
    title: `🛒 Order Received — ${orderId}`,
    description:
      'A new customer order with payment receipt has been submitted and saved to the MixMart database. Review the receipt below and verify in the Admin Panel.',
    color: 0xb4e600,
    fields,
    footer: { text: 'MixMart Store · Verify payment slip & deliver via Order Chat' },
    timestamp: new Date().toISOString(),
  };

  const buttons: Record<string, unknown>[] = [];
  if (appUrl) {
    buttons.push({
      type: 2,
      style: 5,
      label: 'Open Admin Panel',
      url: appUrl,
    });
  }
  if (whatsappUrl) {
    buttons.push({
      type: 2,
      style: 5,
      label: 'WhatsApp Buyer',
      url: whatsappUrl,
    });
  }
  buttons.push({
    type: 2,
    style: 5,
    label: 'Discord Server',
    url: DEFAULT_DISCORD_INVITE,
  });

  const components = [{ type: 1, components: buttons.slice(0, 5) }];

  return { orderId, embed, components };
}

async function sendWebhookAttempt(
  webhookUrl: string,
  embed: Record<string, unknown>,
  components: Record<string, unknown>[] | null,
  image: { buffer: Buffer; mime: string; filename: string } | null,
): Promise<Response> {
  const payload: Record<string, unknown> = {
    username: 'MixMart Orders',
    allowed_mentions: { parse: [] },
    embeds: [image ? { ...embed, image: { url: `attachment://${image.filename}` } } : embed],
  };
  if (components) {
    payload.components = components;
  }

  if (image) {
    const form = new FormData();
    form.append('payload_json', JSON.stringify(payload));
    form.append('files[0]', new Blob([Uint8Array.from(image.buffer)], { type: image.mime }), image.filename);
    return fetch(webhookUrl, { method: 'POST', body: form });
  }

  return fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function handleDiscordOrderWebhook(
  body: DiscordOrderPayload,
  ip: string,
): Promise<{ status: number; json: Record<string, unknown> }> {
  if (isRateLimited(`discord:${ip}`)) {
    return {
      status: 429,
      json: { ok: false, error: 'Too many order notifications. Please try again shortly.' },
    };
  }

  const webhookUrl = readDiscordWebhookUrl();
  if (!webhookUrl) {
    console.warn('[Discord] DISCORD_WEBHOOK_URL is not configured or invalid.');
    return {
      status: 503,
      json: {
        ok: false,
        notConfigured: true,
        error: 'DISCORD_WEBHOOK_URL is not configured on the server.',
      },
    };
  }

  const rawId = safeField(body.orderId, 48, 'UNKNOWN');
  if (!/^[A-Za-z0-9_-]+$/.test(rawId)) {
    return { status: 400, json: { ok: false, error: 'Invalid order ID.' } };
  }

  const { orderId, embed, components } = buildDiscordOrderMessage(body);

  const rawPreview = typeof body.receiptPreviewUrl === 'string' ? body.receiptPreviewUrl.trim() : '';
  const match = rawPreview.match(IMAGE_DATA_URL_RE);
  let image: { buffer: Buffer; mime: string; filename: string } | null = null;
  if (match) {
    const mime = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
    const base64Data = match[2].replace(/\s+/g, '');
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.byteLength > 0 && buffer.byteLength <= MAX_ATTACHMENT_BYTES) {
      const ext = mime === 'image/jpeg' ? 'jpg' : mime.split('/')[1] || 'png';
      image = { buffer, mime, filename: `receipt-${orderId}.${ext}` };
    }
  }

  try {
    // Attempt 1: rich embed + receipt image + Discord link buttons
    let response = await sendWebhookAttempt(webhookUrl, embed, components, image);

    // Fallback 2: standard user-created webhooks reject `components`; retry with image + inline links
    if (!response.ok && response.status === 400) {
      response = await sendWebhookAttempt(webhookUrl, embed, null, image);
    }

    // Fallback 3: if image upload fails for any reason, still deliver the full order embed
    if (!response.ok && image) {
      console.warn(`[Discord] Image upload failed (${response.status}); retrying embed-only.`);
      response = await sendWebhookAttempt(webhookUrl, embed, null, null);
    }

    if (!response.ok) {
      console.error('Discord webhook error status:', response.status);
      return {
        status: 502,
        json: { ok: false, error: `Failed to deliver order alert to Discord (${response.status}).` },
      };
    }

    console.log(`[Discord] Order alert delivered for ${orderId}`);
    return { status: 200, json: { ok: true } };
  } catch (err) {
    console.error('Discord webhook error:', err instanceof Error ? err.message : 'Unknown error');
    return {
      status: 502,
      json: { ok: false, error: 'Unable to reach Discord webhook right now.' },
    };
  }
}

export interface DiscordTicketPayload {
  kind?: unknown; // 'created' | 'buyer_reply'
  ticketId?: unknown;
  subject?: unknown;
  orderId?: unknown;
  buyerEmail?: unknown;
  message?: unknown;
}

export function buildDiscordTicketMessage(
  body: DiscordTicketPayload,
  appUrl: string | null = readPublicAppUrl(),
) {
  const kind = clampText(body.kind, 24) === 'buyer_reply' ? 'buyer_reply' : 'created';
  const ticketId = safeField(body.ticketId, 48, 'UNKNOWN');
  const subject = safeField(body.subject, 180, 'Support Request');
  const orderId = safeField(body.orderId, 48, '');
  const buyerEmail = safeField(body.buyerEmail, 180);
  const message = safeField(body.message, 900);

  const fields: { name: string; value: string; inline: boolean }[] = [
    { name: 'Ticket ID', value: `**${ticketId}**`, inline: true },
    { name: 'From', value: buyerEmail, inline: true },
  ];
  if (orderId) {
    fields.push({ name: 'Order ID', value: orderId, inline: true });
  }
  fields.push({ name: 'Subject', value: subject, inline: false });
  fields.push({ name: kind === 'buyer_reply' ? 'Buyer Reply' : 'Message', value: message, inline: false });

  const quickLinks: string[] = [];
  if (appUrl) quickLinks.push(`[Open Admin Panel](${appUrl})`);
  quickLinks.push(`[Support Discord](${DEFAULT_DISCORD_INVITE})`);
  fields.push({ name: 'Quick Actions', value: quickLinks.join('  •  '), inline: false });

  const embed: Record<string, unknown> = {
    author: { name: 'MixMart Store · Support Tickets' },
    title:
      kind === 'buyer_reply'
        ? `💬 Buyer Reply on Ticket — ${ticketId}`
        : `🎫 New Support Ticket — ${ticketId}`,
    color: kind === 'buyer_reply' ? 0x38bdf8 : 0xfacc15,
    fields,
    footer: { text: 'MixMart Store · Reply inside Admin Panel → Tickets' },
    timestamp: new Date().toISOString(),
  };

  const buttons: Record<string, unknown>[] = [];
  if (appUrl) {
    buttons.push({ type: 2, style: 5, label: 'Open Admin Panel', url: appUrl });
  }
  buttons.push({ type: 2, style: 5, label: 'Discord Server', url: DEFAULT_DISCORD_INVITE });

  return { ticketId, embed, components: [{ type: 1, components: buttons }] };
}

export async function handleDiscordTicketWebhook(
  body: DiscordTicketPayload,
  ip: string,
): Promise<{ status: number; json: Record<string, unknown> }> {
  if (isRateLimited(`discord-ticket:${ip}`)) {
    return {
      status: 429,
      json: { ok: false, error: 'Too many ticket notifications. Please try again shortly.' },
    };
  }
  const webhookUrl = readDiscordWebhookUrl();
  if (!webhookUrl) {
    return {
      status: 503,
      json: { ok: false, notConfigured: true, error: 'DISCORD_WEBHOOK_URL is not configured.' },
    };
  }
  const rawId = safeField(body.ticketId, 48, 'UNKNOWN');
  if (!/^[A-Za-z0-9_-]+$/.test(rawId)) {
    return { status: 400, json: { ok: false, error: 'Invalid ticket ID.' } };
  }

  const { ticketId, embed, components } = buildDiscordTicketMessage(body);
  try {
    let response = await sendWebhookAttempt(webhookUrl, embed, components, null);
    if (!response.ok && response.status === 400) {
      response = await sendWebhookAttempt(webhookUrl, embed, null, null);
    }
    if (!response.ok) {
      return { status: 502, json: { ok: false, error: `Discord webhook failed (${response.status}).` } };
    }
    console.log(`[Discord] Ticket alert delivered for ${ticketId}`);
    return { status: 200, json: { ok: true } };
  } catch (err) {
    console.error('Discord ticket webhook error:', err instanceof Error ? err.message : 'Unknown error');
    return { status: 502, json: { ok: false, error: 'Unable to reach Discord webhook right now.' } };
  }
}

