import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Resolve the backend directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.resolve(__dirname, '../..');

// Load the correct .env file explicitly
const envPath = path.join(backendDir, '.env');

const result = dotenv.config({
    path: envPath,
    override: true
});

if (result.error) {
    throw new Error(`Unable to load .env file: ${envPath}`);
}

// Resolve Firebase credentials path
if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    process.env.GOOGLE_APPLICATION_CREDENTIALS = path.resolve(
        backendDir,
        process.env.GOOGLE_APPLICATION_CREDENTIALS
    );
}

// Environment configuration
export const mode = process.env.DATA_MODE || 'demo';

export const secret = process.env.DEVICE_API_KEY || '';

export const aiUrl =
    process.env.AI_URL || 'http://127.0.0.1:8000';

export const port = Number(process.env.PORT || 5000);

export const host = process.env.HOST || '127.0.0.1';

export const frontendOrigin =
    process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

// Validation
if (!['demo', 'firestore'].includes(mode)) {
    throw new Error('Invalid DATA_MODE');
}

if (
    mode === 'firestore' &&
    (secret.length < 24 || secret.startsWith('replace-'))
) {
    throw new Error('Set a strong DEVICE_API_KEY');
}

// Startup diagnostics
console.log('Environment file:', envPath);
console.log('DATA_MODE:', mode);
console.log('HOST:', host);
console.log('PORT:', port);
console.log('AI_URL:', aiUrl);