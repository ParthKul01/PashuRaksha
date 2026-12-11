import { mode } from '../config/env.js';
import { validId } from '../utils/validation.js';
function invalid(message) { const e = Error(message); e.status = 400; return e; }
export function validateReading(b) {
    if (!b || !validId(b.cowId) || !validId(b.deviceId)) throw invalid('cowId and deviceId required');
    const fields = { temperature: [-40, 100], heartRate: [0, 300], motionX: [-200, 200], motionY: [-200, 200], motionZ: [-200, 200], gyroX: [-2000, 2000], gyroY: [-2000, 2000], gyroZ: [-2000, 2000], battery: [0, 100], latitude: [-90, 90], longitude: [-180, 180] };
    const data = { cowId: b.cowId, deviceId: b.deviceId, lastUpdated: new Date().toISOString(), isDemo: mode === 'demo' || b.isDemo === true };
    for (const [k, [lo, hi]] of Object.entries(fields)) {
        const v = b[k];
        if (v == null) {
            data[k] = null;
            continue;
        }
        if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) throw invalid(`Invalid ${k}`);
        data[k] = v;
    }
    data.temperatureType = ['ambient', 'skin', 'unknown'].includes(b.temperatureType) ? b.temperatureType : 'unknown';
    data.temperatureValid = b.temperatureValid === true && data.temperature !== null && data.temperatureType === 'skin';
    data.heartRateValid = b.heartRateValid === true && data.heartRate !== null;
    data.motionValid = b.motionValid === true && ['motionX', 'motionY', 'motionZ', 'gyroX', 'gyroY', 'gyroZ'].every(k => data[k] !== null);
    data.activity = ['Active', 'Resting', 'Highly Active', 'Unclassified'].includes(b.activity) ? b.activity : 'Unclassified';
    data.gpsValid = b.gpsValid === true && data.latitude !== null && data.longitude !== null;
    data.gpsUpdated = data.gpsValid ? data.lastUpdated : null;
    if (!data.gpsValid) {
        data.latitude = null;
        data.longitude = null;
    }
    return data;
}
