import { db } from '../config/firebase.js';
import { normalize } from '../utils/validation.js';
const seed = { cowId: 'COW001', deviceId: 'BELT001', name: 'Cow 1', temperature: 38.5, temperatureType: 'skin', heartRate: 68, motionX: .25, motionY: .12, motionZ: 9.81, activity: 'Unclassified', latitude: 19.8912, longitude: 74.4785, gpsValid: true, battery: 85, isDemo: true, lastUpdated: new Date().toISOString() };
const memory = new Map([[seed.cowId, seed]]);
const histories = new Map([[seed.cowId, [seed]]]);
export async function listCows() {
    return db ? (await db.collection('cows').get()).docs.map(d => normalize(d.data(), d.id)) : [...memory.values()];
}
export async function listReadings(id) {
    return db ? (await db.collection('cows').doc(id).collection('readings').orderBy('lastUpdated', 'desc').limit(100).get()).docs.map(d => normalize(d.data(), id)).reverse() : (histories.get(id) || []).slice(-100);
}
export async function saveReading(data) {
    const { cowId, deviceId } = data;
    if (db) {
        const ref = db.collection('cows').doc(cowId);
        await db.runTransaction(async tx => {
            const old = await tx.get(ref);
            if (old.exists && old.data().deviceId && old.data().deviceId !== deviceId) {
                const e = Error('Device mismatch'); e.status = 403; throw e;
            }
            tx.set(ref, data, { merge: true });
            tx.set(ref.collection('readings').doc(), data);
        });
    } else {
        memory.set(cowId, { ...memory.get(cowId), ...data });
        histories.set(cowId, [...(histories.get(cowId) || []), data].slice(-100));
    }
}
export async function listPredictionCows() {
    return db ? (await db.collection('cows').get()).docs : [];
}
export async function getPredictionHistory(cow, start, asOf) {
    const snap = await cow.ref.collection('readings').where('lastUpdated', '>=', start).where('lastUpdated', '<', asOf).orderBy('lastUpdated').get();
    return snap.docs.map(d => normalize(d.data(), cow.id)).filter(d => d.isDemo !== true);
}
