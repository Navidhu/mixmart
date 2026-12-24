import { handleDiscordOrderWebhook, type DiscordOrderPayload } from '../server/discord.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }
  const forwarded = req.headers?.['x-forwarded-for'];
  const ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    req.socket?.remoteAddress ||
    'unknown';
  const result = await handleDiscordOrderWebhook(
    (req.body ?? {}) as DiscordOrderPayload,
    ip,
  );
  res.status(result.status).json(result.json);
}
