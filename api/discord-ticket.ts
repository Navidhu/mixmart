import { handleDiscordTicketWebhook, type DiscordTicketPayload } from '../server/discord.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed.' });
    return;
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const result = await handleDiscordTicketWebhook((req.body ?? {}) as DiscordTicketPayload, ip);
  res.status(result.status).json(result.json);
}
