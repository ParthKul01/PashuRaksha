import { aiUrl } from '../config/env.js';
import { db } from '../config/firebase.js';
import { listPredictionCows, getPredictionHistory } from '../models/cowModel.js';
import { savePrediction } from '../models/predictionModel.js';
let aiBusy = false;
export async function runAI() {
    if (!db || aiBusy) return;
    aiBusy = true;
    try {
        const asOf = new Date(Math.floor(Date.now() / 300000) * 300000).toISOString();
        const start = new Date(Date.parse(asOf) - 38 * 3600000).toISOString();
        for (const cow of await listPredictionCows()) {
            try {
                const readings = await getPredictionHistory(cow, start, asOf);
                // Existing sample packets are deliberately excluded from live predictions.
                const response = await fetch(aiUrl + '/predict', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cowId: cow.id, asOf, readings }), signal: AbortSignal.timeout(60000) });
                if (!response.ok) throw Error('AI HTTP ' + response.status);
                const result = await response.json();
                await savePrediction(cow, result);
            } catch (e) { console.error('AI', cow.id, e.message); }
        }
    } catch (e) { console.error('AI scheduler', e.message); } finally { aiBusy = false; }
}
