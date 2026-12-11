import 'dotenv/config';
export const mode = process.env.DATA_MODE || 'demo';
export const secret = process.env.DEVICE_API_KEY || '';
export const aiUrl = process.env.AI_URL || 'http://127.0.0.1:8000';
export const port = Number(process.env.PORT || 5000);
export const host = process.env.HOST || '127.0.0.1';
export const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
if (!['demo', 'firestore'].includes(mode)) throw Error('Invalid DATA_MODE');
if (mode === 'firestore' && (secret.length < 24 || secret.startsWith('replace-'))) throw Error('Set a strong DEVICE_API_KEY');
