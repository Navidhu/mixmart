import {
  type AnalyticsState,
  type Product,
  type RedeemCode,
  type SupportTicket,
} from '../data/storeData';
import type { DemoOrder } from '../components/SubPages';

export function isEmailAdmin(email: string | null, adminEmails: string[]): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return adminEmails.some((a) => a.trim().toLowerCase() === normalized);
}

export interface DiscountResult {
  valid: boolean;
  discountLkr: number;
  finalLkr: number;
  message: string;
  applied?: RedeemCode;
}

export function evaluateRedeemCode(
  rawCode: string,
  subtotalLkr: number,
  codes: RedeemCode[],
  todayIso: string = new Date().toISOString().slice(0, 10),
): DiscountResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, discountLkr: 0, finalLkr: subtotalLkr, message: 'Enter a redeem code.' };
  }
  const match = codes.find((c) => c.code.trim().toUpperCase() === code);
  if (!match) {
    return { valid: false, discountLkr: 0, finalLkr: subtotalLkr, message: 'Invalid redeem code.' };
  }
  if (!match.active) {
    return { valid: false, discountLkr: 0, finalLkr: subtotalLkr, message: 'This code is inactive.' };
  }
  if (match.expiresAt && match.expiresAt < todayIso) {
    return { valid: false, discountLkr: 0, finalLkr: subtotalLkr, message: 'This code has expired.' };
  }
  if (match.maxUses > 0 && match.usedCount >= match.maxUses) {
    return { valid: false, discountLkr: 0, finalLkr: subtotalLkr, message: 'Redeem limit reached.' };
  }
  const rawDiscount =
    match.type === 'percent'
      ? Math.round((subtotalLkr * Math.min(100, Math.max(0, match.value))) / 100)
      : Math.round(Math.max(0, match.value));
  const discountLkr = Math.min(rawDiscount, subtotalLkr);
  const finalLkr = Math.max(0, subtotalLkr - discountLkr);
  const label =
    match.type === 'percent' ? `${match.value}% off` : `${match.value.toLocaleString('en-US')} LKR off`;
  return {
    valid: true,
    discountLkr,
    finalLkr,
    message: `Applied ${match.code} (${label})`,
    applied: match,
  };
}

export interface AnalyticsSummary {
  totalRevenueLkr: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  openTickets: number;
  avgOrderValueLkr: number;
  conversionRatePct: number;
  bankOrders: number;
  ezCashOrders: number;
  bankRevenueLkr: number;
  ezCashRevenueLkr: number;
  topProducts: { name: string; count: number; revenueEst: number }[];
}

export function computeAnalyticsSummary(
  orders: DemoOrder[],
  tickets: SupportTicket[],
  analytics: AnalyticsState,
  products: Product[],
): AnalyticsSummary {
  const validOrders = orders.filter((o) => o.status !== 'Rejected');
  const totalRevenueLkr = validOrders.reduce((s, o) => s + o.totalLkr, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending Verification').length;
  const completedOrders = orders.filter((o) => o.status === 'Completed' || o.status === 'Verified').length;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;
  const avgOrderValueLkr = validOrders.length > 0 ? Math.round(totalRevenueLkr / validOrders.length) : 0;
  const conversionRatePct =
    analytics.totalVisits > 0
      ? Math.min(100, Number(((orders.length / analytics.totalVisits) * 100).toFixed(1)))
      : 0;

  let bankOrders = 0;
  let ezCashOrders = 0;
  let bankRevenueLkr = 0;
  let ezCashRevenueLkr = 0;
  for (const o of validOrders) {
    if (o.paymentMethod === 'bank') {
      bankOrders += 1;
      bankRevenueLkr += o.totalLkr;
    } else {
      ezCashOrders += 1;
      ezCashRevenueLkr += o.totalLkr;
    }
  }

  const productCounts = new Map<string, { count: number; revenueEst: number }>();
  for (const o of validOrders) {
    for (const p of products) {
      if (o.itemsSummary.toLowerCase().includes(p.name.toLowerCase())) {
        const prev = productCounts.get(p.name) ?? { count: 0, revenueEst: 0 };
        productCounts.set(p.name, {
          count: prev.count + 1,
          revenueEst: prev.revenueEst + p.priceLkr,
        });
      }
    }
  }

  const topProducts = Array.from(productCounts.entries())
    .map(([name, stats]) => ({ name, ...stats }))
    .sort((a, b) => b.count - a.count || b.revenueEst - a.revenueEst)
    .slice(0, 5);

  return {
    totalRevenueLkr,
    totalOrders: orders.length,
    pendingOrders,
    completedOrders,
    openTickets,
    avgOrderValueLkr,
    conversionRatePct,
    bankOrders,
    ezCashOrders,
    bankRevenueLkr,
    ezCashRevenueLkr,
    topProducts,
  };
}

function escapeCsvCell(value: string | number | undefined): string {
  const s = String(value ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportOrdersCsv(orders: DemoOrder[]): string {
  const headers = ['Order ID', 'Date', 'Status', 'Payment', 'Total LKR', 'Discount LKR', 'Redeem Code', 'Buyer', 'Email', 'Phone', 'Discord', 'Items', 'Receipt'];
  const rows = orders.map((o) =>
    [
      o.id,
      o.date,
      o.status,
      o.paymentMethod === 'bank'
        ? "People's Bank"
        : o.paymentMethod === 'ezcash'
          ? 'Ez Cash'
          : o.paymentMethod.toUpperCase(),
      o.totalLkr,
      o.discountLkr ?? 0,
      o.redeemCode ?? '',
      o.buyerName,
      o.buyerEmail,
      o.buyerPhone,
      o.discordUser ?? '',
      o.itemsSummary,
      o.receiptName,
    ]
      .map(escapeCsvCell)
      .join(','),
  );
  return [headers.join(','), ...rows].join('\n');
}
