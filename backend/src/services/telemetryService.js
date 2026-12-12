
import { mode } from '../config/env.js';
import { validId } from '../utils/validation.js';

// =====================================================
// INVALID REQUEST ERROR
// =====================================================

function invalid(message) {
    const e = Error(message);
    e.status = 400;
    return e;
}

// =====================================================
// VALIDATE INCOMING SENSOR READINGS
// =====================================================

export function validateReading(b) {

    // Validate cattle and device IDs

    if (!b || !validId(b.cowId) || !validId(b.deviceId)) {
        throw invalid('cowId and deviceId required');
    }

    // =================================================
    // ACCEPTED SENSOR FIELDS AND RANGES
    // =================================================

    const fields = {
        temperature: [-40, 100],
        humidity: [0, 100],

        heartRate: [0, 300],
        normalizedHeartRate: [60, 100],

        motionX: [-200, 200],
        motionY: [-200, 200],
        motionZ: [-200, 200],

        gyroX: [-2000, 2000],
        gyroY: [-2000, 2000],
        gyroZ: [-2000, 2000],

        battery: [0, 100],

        latitude: [-90, 90],
        longitude: [-180, 180]
    };

    // =================================================
    // BASIC DEVICE INFORMATION
    // =================================================

    const data = {
        cowId: b.cowId,
        deviceId: b.deviceId,
        lastUpdated: new Date().toISOString(),
        isDemo: mode === 'demo' || b.isDemo === true
    };

    // =================================================
    // VALIDATE SENSOR VALUES
    // =================================================

    for (const [k, [lo, hi]] of Object.entries(fields)) {

        const v = b[k];

        // Missing or unavailable sensor readings

        if (v == null) {
            data[k] = null;
            continue;
        }

        // Zero normalized pulse means no detected signal

        if (k === 'normalizedHeartRate' && v === 0) {
            data[k] = null;
            continue;
        }

        // Reject invalid numeric readings

        if (
            typeof v !== 'number' ||
            !Number.isFinite(v) ||
            v < lo ||
            v > hi
        ) {
            throw invalid(`Invalid ${k}`);
        }

        data[k] = v;
    }

    // =================================================
    // TEMPERATURE VALIDATION
    // =================================================

    data.temperatureType = [
        'ambient',
        'skin',
        'unknown'
    ].includes(b.temperatureType)
        ? b.temperatureType
        : 'unknown';

    data.temperatureValid =
        b.temperatureValid === true &&
        data.temperature !== null &&
        data.temperatureType === 'skin';

    // =================================================
    // HEART RATE VALIDATION
    // =================================================

    data.heartRateValid =
        b.heartRateValid === true &&
        data.heartRate !== null;

    // Normalized pulse is mathematically scaled,
    // not a validated physiological BPM measurement.

    // =================================================
    // MOTION VALIDATION
    // =================================================

    data.motionValid =
        b.motionValid === true &&
        [
            'motionX',
            'motionY',
            'motionZ',
            'gyroX',
            'gyroY',
            'gyroZ'
        ].every(k => data[k] !== null);

    // =================================================
    // ACTIVITY CLASSIFICATION
    // =================================================

    data.activity = [
        'Active',
        'Resting',
        'Highly Active',
        'Unclassified'
    ].includes(b.activity)
        ? b.activity
        : 'Unclassified';

    // =================================================
    // GPS VALIDATION
    // =================================================

    data.gpsValid =
        b.gpsValid === true &&
        data.latitude !== null &&
        data.longitude !== null;

    data.gpsUpdated =
        data.gpsValid ? data.lastUpdated : null;

    if (!data.gpsValid) {
        data.latitude = null;
        data.longitude = null;
    }

    // =================================================
    // RETURN VALIDATED DATA FOR FIRESTORE
    // =================================================

    return data;
}
