import {
  CATALOG_ENTRIES,
  CURRENCIES,
  type CatalogEntry,
  type CategoryId,
  type CurrencyCode,
} from '../data/storeData';

export interface CartItem {
  key: string;
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  image: string;
  unitPriceLkr: number;
  quantity: number;
  maxStock: number | null;
}

export function formatMoney(amountLkr: number, currency: CurrencyCode): string {
  const cfg = CURRENCIES[currency];
  const converted = amountLkr * cfg.rateFromLkr;
  if (currency === 'lkr') {
    const rounded = Math.round(converted).toLocaleString('en-US');
    return `${rounded} LKR`;
  }
  if (currency === 'btc') {
    return `${cfg.symbol}${converted.toFixed(cfg.decimals)}`;
  }
  const formatted = converted.toLocaleString('en-US', {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  });
  return `${cfg.symbol}${formatted}`;
}

export function formatPriceRange(
  minLkr: number,
  maxLkr: number | undefined,
  currency: CurrencyCode,
): string {
  if (maxLkr !== undefined && maxLkr > minLkr) {
    return `${formatMoney(minLkr, currency)} - ${formatMoney(maxLkr, currency)}`;
  }
  return formatMoney(minLkr, currency);
}

export function filterCatalog(
  entries: CatalogEntry[],
  category: CategoryId,
  query: string,
): CatalogEntry[] {
  const normalized = query.trim().toLowerCase();
  return entries.filter((entry) => {
    const item = entry.data;
    const matchesCategory = category === 'all' || item.category === category;
    if (!matchesCategory) return false;
    if (!normalized) return true;
    const haystack = `${item.name} ${item.summary} ${item.category}`.toLowerCase();
    return haystack.includes(normalized);
  });
}

export function addOrIncrementCartItem(items: CartItem[], next: Omit<CartItem, 'quantity'>): CartItem[] {
  const existing = items.find((i) => i.key === next.key);
  if (!existing) {
    const qty = next.maxStock !== null ? Math.min(1, Math.max(0, next.maxStock)) : 1;
    if (qty <= 0) return items;
    return [...items, { ...next, quantity: qty }];
  }
  const targetQty = existing.quantity + 1;
  const clampedQty =
    existing.maxStock !== null ? Math.min(targetQty, existing.maxStock) : Math.min(targetQty, 99);
  return items.map((i) => (i.key === next.key ? { ...i, quantity: clampedQty } : i));
}

export function updateCartQuantity(items: CartItem[], key: string, delta: number): CartItem[] {
  return items
    .map((item) => {
      if (item.key !== key) return item;
      const next = item.quantity + delta;
      if (next <= 0) return null;
      const clamped = item.maxStock !== null ? Math.min(next, item.maxStock) : Math.min(next, 99);
      return { ...item, quantity: clamped };
    })
    .filter((i): i is CartItem => i !== null);
}

export function getCartSubtotalLkr(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPriceLkr * item.quantity, 0);
}

export function getCartTotalCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getDefaultCategoryCount(category: CategoryId): number {
  if (category === 'all') return CATALOG_ENTRIES.length;
  return CATALOG_ENTRIES.filter((entry) => entry.data.category === category).length;
}
