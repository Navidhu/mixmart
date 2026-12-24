import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDiscordOrderMessage,
  buildDiscordTicketMessage,
  handleDiscordOrderWebhook,
  readDiscordWebhookUrl,
} from './discord';

test('readDiscordWebhookUrl accepts valid URLs, strips quotes, and blocks invalid hosts', () => {
  const prev = process.env.DISCORD_WEBHOOK_URL;
  try {
    delete process.env.DISCORD_WEBHOOK_URL;
    assert.equal(readDiscordWebhookUrl(), null);

    process.env.DISCORD_WEBHOOK_URL = '"https://discord.com/api/webhooks/123456789/abc_DEF-123"';
    assert.equal(
      readDiscordWebhookUrl(),
      'https://discord.com/api/webhooks/123456789/abc_DEF-123',
    );

    process.env.DISCORD_WEBHOOK_URL = 'https://evil.example.com/api/webhooks/123/abc';
    assert.equal(readDiscordWebhookUrl(), null);

    process.env.DISCORD_WEBHOOK_URL = 'https://canary.discord.com/api/webhooks/123/abc/';
    assert.equal(readDiscordWebhookUrl(), 'https://canary.discord.com/api/webhooks/123/abc');
  } finally {
    if (prev === undefined) delete process.env.DISCORD_WEBHOOK_URL;
    else process.env.DISCORD_WEBHOOK_URL = prev;
  }
});

test('buildDiscordOrderMessage includes all order fields and link buttons', () => {
  const { orderId, embed, components } = buildDiscordOrderMessage(
    {
      orderId: 'MM-586570',
      date: 'Dec 21, 2026',
      buyerName: 'Anuhas Bandara',
      buyerEmail: 'buyer@example.com',
      buyerPhone: '0718557705',
      discordUser: 'anuhas_gg',
      itemsSummary: '1x Discord Server Boost (1 Month)',
      totalLkr: 1400,
      discountLkr: 200,
      redeemCode: 'BOOST200',
      paymentMethod: 'bank',
      note: 'Please boost fast',
      receiptName: 'slip.jpg',
      receiptType: 'image/jpeg',
    },
    'https://mixmart.example.com',
  );

  assert.equal(orderId, 'MM-586570');
  const fields = embed.fields as { name: string; value: string }[];
  assert.ok(fields.some((f) => f.name === 'Ordered Items' && f.value.includes('Discord Server Boost')));
  assert.ok(fields.some((f) => f.name === 'Promo / Discount' && f.value.includes('BOOST200')));
  assert.ok(fields.some((f) => f.name === 'Receipt File' && f.value.includes('slip.jpg')));
  assert.ok(fields.some((f) => f.name === 'Buyer Note' && f.value.includes('Please boost fast')));

  const row = components[0] as { type: number; components: { label: string; url: string }[] };
  assert.equal(row.type, 1);
  assert.ok(row.components.some((b) => b.label === 'Open Admin Panel'));
  assert.ok(row.components.some((b) => b.label === 'WhatsApp Buyer' && b.url.includes('94718557705')));
  assert.ok(row.components.some((b) => b.label === 'Discord Server'));
});

test('handleDiscordOrderWebhook returns 503 when unconfigured', async () => {
  const prev = process.env.DISCORD_WEBHOOK_URL;
  delete process.env.DISCORD_WEBHOOK_URL;
  try {
    const res = await handleDiscordOrderWebhook(
      { orderId: 'MM-100001', itemsSummary: 'Test item' },
      '10.0.0.1',
    );
    assert.equal(res.status, 503);
    assert.equal(res.json.notConfigured, true);
  } finally {
    if (prev !== undefined) process.env.DISCORD_WEBHOOK_URL = prev;
  }
});

test('handleDiscordOrderWebhook rejects invalid order IDs', async () => {
  const prev = process.env.DISCORD_WEBHOOK_URL;
  process.env.DISCORD_WEBHOOK_URL = 'https://discord.com/api/webhooks/123456789/token_value';
  try {
    const res = await handleDiscordOrderWebhook(
      { orderId: '../bad/id', itemsSummary: 'Test' },
      '10.0.0.2',
    );
    assert.equal(res.status, 400);
  } finally {
    if (prev === undefined) delete process.env.DISCORD_WEBHOOK_URL;
    else process.env.DISCORD_WEBHOOK_URL = prev;
  }
});

test('buildDiscordTicketMessage formats created and buyer_reply embeds with buttons', () => {
  const created = buildDiscordTicketMessage(
    {
      kind: 'created',
      ticketId: 'TK-1042',
      subject: 'Boost not received',
      orderId: 'MM-586570',
      buyerEmail: 'buyer@example.com',
      message: 'Please check my boost order.',
    },
    'https://mixmart.example.com',
  );
  assert.equal(created.ticketId, 'TK-1042');
  assert.ok(String(created.embed.title).includes('New Support Ticket'));
  const fields = created.embed.fields as { name: string; value: string }[];
  assert.ok(fields.some((f) => f.name === 'Order ID' && f.value === 'MM-586570'));
  assert.ok(fields.some((f) => f.name === 'Message' && f.value.includes('Please check')));

  const reply = buildDiscordTicketMessage(
    {
      kind: 'buyer_reply',
      ticketId: 'TK-1042',
      subject: 'Boost not received',
      buyerEmail: 'buyer@example.com',
      message: 'Any update?',
    },
    'https://mixmart.example.com',
  );
  assert.ok(String(reply.embed.title).includes('Buyer Reply'));
});
