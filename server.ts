import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ALLOWED_EVENTS,
  EMAIL_RE,
  buildMixMartEmail,
  clampText,
  getTransporter,
  isRateLimited,
  readSmtpCredentials,
  handleRequestLoginCode,
  handleVerifyLoginCode,
  type EmailEventType,
} from './server/mailer.js';
import {
  handleDiscordOrderWebhook,
  handleDiscordTicketWebhook,
  readDiscordWebhookUrl,
  type DiscordOrderPayload,
  type DiscordTicketPayload,
} from './server/discord.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Scoped 8mb JSON parser only for order webhook (supports image receipt attachment)
  app.post('/api/discord-order', express.json({ limit: '8mb' }), async (req, res) => {
    const result = await handleDiscordOrderWebhook(
      (req.body ?? {}) as DiscordOrderPayload,
      req.ip || 'unknown',
    );
    res.status(result.status).json(result.json);
  });

  app.use(express.json({ limit: '64kb' }));

  app.post('/api/discord-ticket', async (req, res) => {
    const result = await handleDiscordTicketWebhook(
      (req.body ?? {}) as DiscordTicketPayload,
      req.ip || 'unknown',
    );
    res.status(result.status).json(result.json);
  });

  app.get('/api/discord-status', (_req, res) => {
    res.json({ configured: Boolean(readDiscordWebhookUrl()) });
  });

  app.get('/api/email-status', (_req, res) => {
    const { user, pass } = readSmtpCredentials();
    res.json({ configured: Boolean(user && pass) });
  });

  app.post('/api/auth-request', async (req, res) => {
    const result = await handleRequestLoginCode((req.body ?? {}) as Record<string, unknown>, req.ip || 'unknown');
    res.status(result.status).json(result.json);
  });

  app.post('/api/auth-verify', (req, res) => {
    const result = handleVerifyLoginCode((req.body ?? {}) as Record<string, unknown>, req.ip || 'unknown');
    res.status(result.status).json(result.json);
  });

  app.post('/api/send-email', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(ip)) {
      res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
      return;
    }

    const smtp = getTransporter();
    if (!smtp) {
      res.status(503).json({
        ok: false,
        error: 'Email service is not configured yet on the server.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const event = clampText(body.event, 48) as EmailEventType;
    const isAdminAlert =
      event === 'admin_order_alert' ||
      event === 'admin_ticket_alert' ||
      event === 'buyer_ticket_reply';
    const rawTo = isAdminAlert ? smtp.fromAddress : clampText(body.to, 180);

    if (!ALLOWED_EVENTS.has(event)) {
      res.status(400).json({ ok: false, error: 'Invalid notification type.' });
      return;
    }
    if (!EMAIL_RE.test(rawTo)) {
      res.status(400).json({ ok: false, error: 'Invalid recipient email address.' });
      return;
    }

    try {
      const { mailSubject, html, plainText } = buildMixMartEmail(event, body);
      await smtp.transporter.sendMail({
        from: `"MixMart" <${smtp.fromAddress}>`,
        to: rawTo,
        subject: mailSubject,
        text: plainText,
        html,
      });
      res.json({ ok: true });
    } catch (err) {
      console.error('Email send error:', err instanceof Error ? err.message : 'Unknown error');
      res.status(502).json({ ok: false, error: 'Unable to send email notification right now.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use((req, res, next) => {
        if (req.path.startsWith('/api/')) return next();
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MixMart server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
