import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import crypto from 'node:crypto';
import { insertMessage } from './db.js';
import path from 'node:path';
import fs from 'node:fs';

const app = express();
const PORT = process.env.PORT || 3000;

// Security
app.use(helmet());
app.use(express.json());

// CORS
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({ origin: (origin, cb) => {
  if (!origin) return cb(null, true);
  if (allowed.includes(origin)) return cb(null, true);
  return cb(new Error('Not allowed by CORS'));
}}));

// Rate limit API
const limiter = rateLimit({ windowMs: 60_000, max: 20 });
app.use('/api/', limiter);

// Health
app.get('/api/healthz', (_req, res) => res.json({ ok: true }));

// Contact API
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message, recaptchaToken } = req.body || {};
    if (!name || !email || !message || !recaptchaToken) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify reCAPTCHA v2
    const secret = process.env.RECAPTCHA_SECRET;
    const params = new URLSearchParams();
    params.append('secret', secret);
    params.append('response', recaptchaToken);
    params.append('remoteip', req.ip);

    const captchaResp = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params
    });
    const captchaJson = await captchaResp.json();
    if (!captchaJson.success) {
      return res.status(403).json({ error: 'reCAPTCHA failed' });
    }

    const ip_hash = crypto.createHash('sha256').update(req.ip || '').digest('hex');
    const user_agent = req.get('user-agent')?.slice(0, 255) || null;

    insertMessage.run({ name, email, message, ip_hash, user_agent });
    return res.status(201).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Serve frontend build if exists
const clientDist = path.resolve(process.cwd(), '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.listen(PORT, () => console.log(`Server running on :${PORT}`));
