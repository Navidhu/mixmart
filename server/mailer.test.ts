import assert from 'node:assert/strict';
import test from 'node:test';
import { buildMixMartEmail } from './mailer';

test('order_confirmation renders itemized invoice and honors showPoweredBy flag', () => {
  const withCredit = buildMixMartEmail('order_confirmation', {
    storeName: 'MixMart',
    showPoweredBy: true,
    orderId: 'MM-586570',
    orderDate: 'Dec 21, 2026',
    buyerName: 'Anuhas',
    buyerEmail: 'buyer@example.com',
    itemsSummary: '1× Discord Server Boost (1 Month)',
    subtotalLkr: '1,600 LKR',
    discountLkr: '200 LKR',
    redeemCode: 'BOOST200',
    totalLkr: '1,400 LKR',
    paymentMethod: "People's Bank Transfer",
    receiptName: 'slip.jpg',
    durationLabel: '1 Month (30 Days)',
    expiryDate: 'Jan 20, 2027',
  });
  assert.ok(withCredit.mailSubject.includes('MM-586570'));
  assert.ok(withCredit.html.includes('Discord Server Boost'));
  assert.ok(withCredit.html.includes('BOOST200'));
  assert.ok(withCredit.html.includes('Jan 20, 2027'));
  assert.ok(withCredit.html.includes('Powered by'));

  const withoutCredit = buildMixMartEmail('order_confirmation', {
    storeName: 'MixMart',
    showPoweredBy: false,
    orderId: 'MM-586570',
    itemsSummary: '1× Home Cape',
    totalLkr: '1,000 LKR',
  });
  assert.ok(!withoutCredit.html.includes('Powered by'));
});

test('order_completed and expiry_reminder templates render cleanly', () => {
  const done = buildMixMartEmail('order_completed', {
    orderId: 'MM-777001',
    buyerName: 'Nimal',
    itemsSummary: '1× Discord Nitro (1 Month)',
    totalLkr: '2,500 LKR',
    expiryDate: 'Jan 20, 2027',
    durationLabel: '1 Month (30 Days)',
  });
  assert.ok(done.html.includes('Paid &amp; Completed') || done.html.includes('Paid & Completed'));
  assert.ok(done.html.includes('Jan 20, 2027'));

  const reminder = buildMixMartEmail('expiry_reminder', {
    orderId: 'MM-777001',
    buyerName: 'Nimal',
    itemsSummary: '1× Discord Nitro (1 Month)',
    expiryDate: 'Dec 24, 2026',
    durationLabel: '1 Month (30 Days)',
    daysRemaining: 3,
  });
  assert.ok(reminder.mailSubject.includes('3 day(s) remaining'));
  assert.ok(reminder.html.includes('Dec 24, 2026'));

  const reply = buildMixMartEmail('buyer_ticket_reply', {
    ticketId: 'TK-1234',
    buyerName: 'buyer@example.com',
    subject: 'Boost issue',
    message: 'Thanks, waiting for boost!',
  });
  assert.ok(reply.mailSubject.includes('TK-1234'));
  assert.ok(reply.html.includes('Thanks, waiting for boost!'));
});
