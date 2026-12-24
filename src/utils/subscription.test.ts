import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getSubscriptionInfo,
  parseDurationDays,
  parseInvoiceLineItems,
  parseOrderDate,
} from './subscription.js';

test('parseOrderDate handles label and ISO formats', () => {
  const d1 = parseOrderDate('Dec 21, 2026');
  assert.ok(d1);
  assert.equal(d1.toISOString().slice(0, 10), '2026-12-21');

  const d2 = parseOrderDate('2026-11-05');
  assert.ok(d2);
  assert.equal(d2.toISOString().slice(0, 10), '2026-11-05');

  assert.equal(parseOrderDate('invalid-date'), null);
});

test('parseDurationDays detects months, days, years, and default boosts', () => {
  assert.deepEqual(parseDurationDays('1× Discord Server Boost (1 Month (30 Days Warranty))'), {
    days: 30,
    label: '1 Month (30 Days)',
  });
  assert.deepEqual(parseDurationDays('1× Server Boost (3 Months)'), {
    days: 90,
    label: '3 Months (90 Days)',
  });
  assert.deepEqual(parseDurationDays('1× Nitro 1 Year'), {
    days: 365,
    label: '1 Year',
  });
  assert.deepEqual(parseDurationDays('1× Trial (14 Days)'), {
    days: 14,
    label: '14 Days',
  });
  assert.equal(parseDurationDays('1× Minecraft Home Cape (Standard)'), null);
});

test('getSubscriptionInfo marks active, expiring_soon, and expired accurately', () => {
  const active = getSubscriptionInfo(
    'Dec 01, 2026',
    '1× Discord Server Boost (1 Month)',
    new Date('2026-12-10T00:00:00Z'),
  );
  assert.ok(active);
  assert.equal(active.status, 'active');
  assert.equal(active.expiryDateIso, '2026-12-31');
  assert.equal(active.daysRemaining, 21);

  const expiring = getSubscriptionInfo(
    'Dec 01, 2026',
    '1× Discord Server Boost (1 Month)',
    new Date('2026-12-28T00:00:00Z'),
  );
  assert.ok(expiring);
  assert.equal(expiring.status, 'expiring_soon');
  assert.equal(expiring.daysRemaining, 3);

  const expired = getSubscriptionInfo(
    'Nov 01, 2026',
    '1× Discord Server Boost (1 Month)',
    new Date('2026-12-10T00:00:00Z'),
  );
  assert.ok(expired);
  assert.equal(expired.status, 'expired');
  assert.ok(expired.daysRemaining < 0);
});

test('parseInvoiceLineItems splits multi-item summaries cleanly', () => {
  const rows = parseInvoiceLineItems(
    '2× Discord Server Boost (1 Month), 1× Home Cape (Standard, Rare)',
  );
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { qty: 2, label: 'Discord Server Boost (1 Month)' });
  assert.deepEqual(rows[1], { qty: 1, label: 'Home Cape (Standard, Rare)' });
});
