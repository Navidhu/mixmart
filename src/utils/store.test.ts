import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATALOG_ENTRIES,
  CATEGORIES,
  DEFAULT_ANALYTICS,
  DEFAULT_SOCIAL_LINKS,
  DISCORD_URL,
  OWNER_ADMIN_EMAIL,
  PAYMENT_DETAILS,
  type RedeemCode,
} from '../data/storeData';
import {
  addOrIncrementCartItem,
  filterCatalog,
  formatMoney,
  formatPriceRange,
  getCartSubtotalLkr,
  getCartTotalCount,
  getDefaultCategoryCount,
  updateCartQuantity,
} from './store';
import {
  computeAnalyticsSummary,
  evaluateRedeemCode,
  exportOrdersCsv,
  isEmailAdmin,
} from './admin';

test('category counts match MixMart catalog items exactly', () => {
  for (const cat of CATEGORIES) {
    assert.equal(getDefaultCategoryCount(cat.id), cat.count, `Mismatch for ${cat.id}`);
  }
  assert.equal(getDefaultCategoryCount('all'), 10);
  assert.equal(getDefaultCategoryCount('special-deals'), 1);
});

test('MixMart LKR prices, payment details, and Discord-only default link are exact', () => {
  assert.equal(formatMoney(1400, 'lkr'), '1,400 LKR');
  assert.equal(formatMoney(2000, 'lkr'), '2,000 LKR');
  assert.equal(formatMoney(2500, 'lkr'), '2,500 LKR');
  assert.equal(formatMoney(100, 'lkr'), '100 LKR');
  assert.equal(formatMoney(600, 'lkr'), '600 LKR');
  assert.equal(formatMoney(1500, 'lkr'), '1,500 LKR');
  assert.equal(formatPriceRange(1400, 2000, 'lkr'), '1,400 LKR - 2,000 LKR');
  assert.equal(formatMoney(295, 'usd'), '$1.00');
  assert.equal(PAYMENT_DETAILS.bank.accountNumber, '086200240012964');
  assert.equal(PAYMENT_DETAILS.ezCash.number, '0766524365');
  assert.equal(DEFAULT_SOCIAL_LINKS.length, 1);
  assert.equal(DEFAULT_SOCIAL_LINKS[0].key, 'discord');
  assert.equal(DEFAULT_SOCIAL_LINKS[0].href, DISCORD_URL);
});

test('catalog filter combines category and search query', () => {
  const capes = filterCatalog(CATALOG_ENTRIES, 'capes', '');
  assert.equal(capes.length, 7);
  const cherry = filterCatalog(CATALOG_ENTRIES, 'capes', 'cherry');
  assert.equal(cherry.length, 2);
  assert.ok(cherry.some((e) => e.data.name === 'Cherry Blossom Cape'));
  const cherryExact = filterCatalog(CATALOG_ENTRIES, 'capes', 'cherry blossom cape');
  assert.equal(cherryExact.length, 1);
  assert.equal(cherryExact[0].data.name, 'Cherry Blossom Cape');
  const discord = filterCatalog(CATALOG_ENTRIES, 'discord', 'boost');
  assert.equal(discord.length, 1);
});

test('cart operations calculate LKR subtotals and quantities correctly', () => {
  const sample = {
    key: 'boost::3m',
    productId: 'discord-server-boost',
    variantId: 'boost-3m',
    name: 'Discord Server Boost',
    variantLabel: '3 Month (90 Days Warranty)',
    image: '/images/mixmart/discord-boost-levels.png',
    unitPriceLkr: 2000,
    maxStock: null,
  };
  let cart = addOrIncrementCartItem([], sample);
  cart = addOrIncrementCartItem(cart, sample);
  assert.equal(getCartTotalCount(cart), 2);
  assert.equal(getCartSubtotalLkr(cart), 4000);

  cart = updateCartQuantity(cart, sample.key, -1);
  assert.equal(getCartSubtotalLkr(cart), 2000);

  cart = updateCartQuantity(cart, sample.key, -1);
  assert.equal(cart.length, 0);
});

test('admin authorization is case-insensitive and protects owner', () => {
  const admins = [OWNER_ADMIN_EMAIL, 'mod@mixmart.lk'];
  assert.equal(isEmailAdmin('MRDEVILE246@GMAIL.COM', admins), true);
  assert.equal(isEmailAdmin(' mod@mixmart.lk ', admins), true);
  assert.equal(isEmailAdmin('buyer@gmail.com', admins), false);
  assert.equal(isEmailAdmin(null, admins), false);
});

test('redeem code evaluation handles percent, fixed, expired, inactive, and max uses', () => {
  const codes: RedeemCode[] = [
    { id: '1', code: 'PCT10', type: 'percent', value: 10, maxUses: 10, usedCount: 2, active: true, createdAt: 'Dec 21, 2026' },
    { id: '2', code: 'FLAT250', type: 'fixed', value: 250, maxUses: 0, usedCount: 0, active: true, createdAt: 'Dec 21, 2026' },
    { id: '3', code: 'OLD', type: 'fixed', value: 100, maxUses: 0, usedCount: 0, active: true, expiresAt: '2026-01-01', createdAt: 'Jan 01, 2025' },
    { id: '4', code: 'PAUSED', type: 'percent', value: 20, maxUses: 0, usedCount: 0, active: false, createdAt: 'Dec 21, 2026' },
    { id: '5', code: 'FULL', type: 'fixed', value: 100, maxUses: 2, usedCount: 2, active: true, createdAt: 'Dec 21, 2026' },
  ];

  const pct = evaluateRedeemCode('pct10', 2000, codes, '2026-12-21');
  assert.equal(pct.valid, true);
  assert.equal(pct.discountLkr, 200);
  assert.equal(pct.finalLkr, 1800);

  const flat = evaluateRedeemCode('FLAT250', 100, codes, '2026-12-21');
  assert.equal(flat.valid, true);
  assert.equal(flat.discountLkr, 100);
  assert.equal(flat.finalLkr, 0);

  assert.equal(evaluateRedeemCode('OLD', 1000, codes, '2026-12-21').valid, false);
  assert.equal(evaluateRedeemCode('PAUSED', 1000, codes, '2026-12-21').valid, false);
  assert.equal(evaluateRedeemCode('FULL', 1000, codes, '2026-12-21').valid, false);
  assert.equal(evaluateRedeemCode('NOPE', 1000, codes, '2026-12-21').valid, false);
});

test('analytics summary and CSV export handle orders accurately', () => {
  const orders = [
    {
      id: 'MM-100001',
      date: 'Dec 21, 2026',
      totalLkr: 2000,
      itemsSummary: '1× Discord Server Boost (3 Month)',
      paymentMethod: 'bank' as const,
      buyerName: 'Kasun',
      buyerEmail: 'kasun@test.com',
      buyerPhone: '0771234567',
      receiptName: 'slip.png',
      receiptType: 'image/png',
      status: 'Completed' as const,
    },
    {
      id: 'MM-100002',
      date: 'Dec 21, 2026',
      totalLkr: 1500,
      itemsSummary: '1× Cherry Blossom Cape',
      paymentMethod: 'ezcash' as const,
      buyerName: 'Nethmi',
      buyerEmail: 'nethmi@test.com',
      buyerPhone: '0761234567',
      receiptName: 'ez.jpg',
      receiptType: 'image/jpeg',
      status: 'Rejected' as const,
    },
  ];
  const analytics = { ...DEFAULT_ANALYTICS, totalVisits: 20 };
  const summary = computeAnalyticsSummary(orders, [], analytics, []);
  assert.equal(summary.totalRevenueLkr, 2000);
  assert.equal(summary.completedOrders, 1);
  assert.equal(summary.bankOrders, 1);
  assert.equal(summary.ezCashOrders, 0);
  assert.equal(summary.conversionRatePct, 10);

  const csv = exportOrdersCsv(orders);
  assert.ok(csv.includes('Order ID,Date,Status'));
  assert.ok(csv.includes('MM-100001'));
  assert.ok(csv.includes("People's Bank"));
});
