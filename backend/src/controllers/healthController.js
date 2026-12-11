import { mode } from '../config/env.js';
export function health(req, res) { res.json({ ok: true, mode }); }
