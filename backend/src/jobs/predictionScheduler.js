import { db } from '../config/firebase.js';
import { runAI } from '../services/aiService.js';
export function startPredictionScheduler() {
    if (!db) return;
    runAI();
    let lastSlot = Math.floor(Date.now() / 300000);
    return setInterval(() => {
        const slot = Math.floor(Date.now() / 300000);
        if (slot !== lastSlot) { lastSlot = slot; runAI(); }
    }, 1000);
}
