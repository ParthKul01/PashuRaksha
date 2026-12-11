import { timingSafeEqual } from 'node:crypto';
import { secret } from '../config/env.js';
export const auth = (req, res, next) => { const k = Buffer.from(req.get('x-device-key') || ''), s = Buffer.from(secret); if (!s.length || k.length !== s.length || !timingSafeEqual(k, s)) return res.status(401).json({ error: 'Invalid device key' }); next(); };
