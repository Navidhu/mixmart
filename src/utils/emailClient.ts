export type EmailNotificationEvent =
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

export interface EmailNotificationPayload {
  event: EmailNotificationEvent;
  to?: string;
  storeName?: string;
  showPoweredBy?: boolean;
  orderId?: string;
  orderDate?: string;
  ticketId?: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerPhone?: string;
  discordUser?: string;
  itemsSummary?: string;
  subtotalLkr?: string;
  discountLkr?: string;
  redeemCode?: string;
  totalLkr?: string;
  paymentMethod?: string;
  receiptName?: string;
  status?: string;
  note?: string;
  subject?: string;
  message?: string;
  deliveryLabel?: string;
  expiryDate?: string;
  durationLabel?: string;
  daysRemaining?: number;
}

export async function sendStoreEmail(payload: EmailNotificationPayload): Promise<boolean> {
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchEmailConfigured(): Promise<boolean> {
  try {
    const res = await fetch('/api/email-status');
    if (!res.ok) return false;
    const data = (await res.json()) as { configured?: boolean };
    return Boolean(data.configured);
  } catch {
    return false;
  }
}

export type RequestCodeResult =
  | { ok: true; token: string }
  | { ok: false; notConfigured: boolean; error: string };

export async function requestLoginCode(email: string): Promise<RequestCodeResult> {
  try {
    const res = await fetch('/api/auth-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      token?: string;
      error?: string;
      notConfigured?: boolean;
    };
    if (res.ok && data.ok && data.token) return { ok: true, token: data.token };
    return {
      ok: false,
      notConfigured: res.status === 503 || res.status === 404 || Boolean(data.notConfigured),
      error: data.error || 'Could not send the verification email.',
    };
  } catch {
    return { ok: false, notConfigured: true, error: 'Could not reach the server.' };
  }
}

export async function verifyLoginCode(
  email: string,
  code: string,
  token: string,
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/auth-verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, token }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    return { ok: Boolean(res.ok && data.ok), error: data.error };
  } catch {
    return { ok: false, error: 'Could not reach the server.' };
  }
}
