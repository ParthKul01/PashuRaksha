import { db } from '../config/firebase.js';
export async function getPrediction(id) {
    const doc = db ? await db.collection('cows').doc(id).collection('predictions').doc('latest').get() : null;
    return doc?.exists ? doc.data() : null;
}
export async function savePrediction(cow, result) {
    await cow.ref.collection('predictions').doc('latest').set({ ...result, source: 'live', processedAt: new Date().toISOString() });
}
