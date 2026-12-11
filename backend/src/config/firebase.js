import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { mode } from './env.js';
export const db = mode === 'firestore' ? getFirestore(initializeApp({ credential: applicationDefault() })) : null;
