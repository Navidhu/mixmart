export interface DiscordOrderAlert {
  orderId: string;
  date: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  discordUser?: string;
  itemsSummary: string;
  totalLkr: number;
  discountLkr?: number;
  redeemCode?: string;
  paymentMethod: string;
  note?: string;
  receiptName: string;
  receiptType: string;
  receiptPreviewUrl?: string;
}

export async function sendDiscordOrderAlert(payload: DiscordOrderAlert): Promise<boolean> {
  try {
    const res = await fetch('/api/discord-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface DiscordTicketAlert {
  kind: 'created' | 'buyer_reply';
  ticketId: string;
  subject: string;
  orderId?: string;
  buyerEmail: string;
  message: string;
}

export async function sendDiscordTicketAlert(payload: DiscordTicketAlert): Promise<boolean> {
  try {
    const res = await fetch('/api/discord-ticket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

