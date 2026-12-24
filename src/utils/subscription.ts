export interface SubscriptionInfo {
  durationDays: number;
  durationLabel: string;
  purchaseDateIso: string;
  expiryDateIso: string;
  expiryDateLabel: string;
  daysRemaining: number;
  progressPct: number;
  status: 'active' | 'expiring_soon' | 'expired';
}

export interface InvoiceLineItem {
  label: string;
  qty: number;
  unitHint?: string;
}

const MONTH_MAP: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

/**
 * Parses a human-readable order date string like "Dec 21, 2026" or ISO date "2026-12-21".
 * Returns null if the string cannot be reliably parsed.
 */
export function parseOrderDate(raw: string): Date | null {
  const s = (raw || '').trim();
  if (!s) return null;

  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const d = new Date(Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const labelMatch = s.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})$/);
  if (labelMatch) {
    const mKey = labelMatch[1].slice(0, 3).toLowerCase();
    const month = MONTH_MAP[mKey];
    if (month !== undefined) {
      const d = new Date(Date.UTC(Number(labelMatch[3]), month, Number(labelMatch[2])));
      return Number.isNaN(d.getTime()) ? null : d;
    }
  }

  const fallback = new Date(s);
  if (!Number.isNaN(fallback.getTime())) {
    return new Date(Date.UTC(fallback.getUTCFullYear(), fallback.getUTCMonth(), fallback.getUTCDate()));
  }
  return null;
}

/**
 * Extracts subscription/warranty duration in days from an order items summary string.
 */
export function parseDurationDays(itemsSummary: string): { days: number; label: string } | null {
  const text = itemsSummary || '';

  const yearMatch = text.match(/(\d+)\s*year/i);
  if (yearMatch) {
    const n = Math.max(1, Number(yearMatch[1]));
    return { days: n * 365, label: n === 1 ? '1 Year' : `${n} Years` };
  }

  const dayMatch = text.match(/(\d+)\s*days?\s*(?:warranty|access|plan|boost|nitro)?/i);
  const monthMatch = text.match(/(\d+)\s*months?/i);

  if (monthMatch) {
    const n = Math.max(1, Number(monthMatch[1]));
    return { days: n * 30, label: n === 1 ? '1 Month (30 Days)' : `${n} Months (${n * 30} Days)` };
  }

  if (dayMatch) {
    const d = Math.max(1, Number(dayMatch[1]));
    return { days: d, label: `${d} Days` };
  }

  if (/monthly|boost|nitro/i.test(text)) {
    return { days: 30, label: '1 Month (30 Days)' };
  }

  return null;
}

function formatUtcDateLabel(date: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getUTCMonth()]} ${String(date.getUTCDate()).padStart(2, '0')}, ${date.getUTCFullYear()}`;
}

/**
 * Computes subscription expiry details relative to `nowDate` (UTC day boundary).
 * Orders with 0..5 days left are flagged as `expiring_soon` so month-end reminders trigger cleanly.
 */
export function getSubscriptionInfo(
  orderDateStr: string,
  itemsSummary: string,
  nowDate: Date = new Date(),
  reminderWindowDays = 5,
): SubscriptionInfo | null {
  const duration = parseDurationDays(itemsSummary);
  if (!duration) return null;

  const purchase = parseOrderDate(orderDateStr);
  if (!purchase) return null;

  const expiry = new Date(purchase.getTime() + duration.days * 86_400_000);
  const todayUtc = Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate());
  const msLeft = expiry.getTime() - todayUtc;
  const daysRemaining = Math.ceil(msLeft / 86_400_000);
  const elapsed = duration.days - daysRemaining;
  const progressPct = Math.max(0, Math.min(100, Math.round((elapsed / duration.days) * 100)));

  let status: SubscriptionInfo['status'] = 'active';
  if (daysRemaining < 0) status = 'expired';
  else if (daysRemaining <= reminderWindowDays) status = 'expiring_soon';

  return {
    durationDays: duration.days,
    durationLabel: duration.label,
    purchaseDateIso: purchase.toISOString().slice(0, 10),
    expiryDateIso: expiry.toISOString().slice(0, 10),
    expiryDateLabel: formatUtcDateLabel(expiry),
    daysRemaining,
    progressPct,
    status,
  };
}

/**
 * Splits an items summary like "1× Discord Boost (1 Month), 2× Home Cape (Standard)" into structured rows.
 */
export function parseInvoiceLineItems(itemsSummary: string): InvoiceLineItem[] {
  const raw = (itemsSummary || '').trim();
  if (!raw) return [];

  return raw
    .split(/,\s*(?=\d+\s*[×xX]\s)/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^(\d+)\s*[×xX]\s*(.+)$/);
      if (!m) return { label: part, qty: 1 };
      return { qty: Math.max(1, Number(m[1])), label: m[2].trim() };
    });
}
