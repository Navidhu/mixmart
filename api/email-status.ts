import { readSmtpCredentials } from '../server/mailer.js';

export default function handler(_req: any, res: any) {
  const { user, pass } = readSmtpCredentials();
  res.status(200).json({ configured: Boolean(user && pass) });
}
