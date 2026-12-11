import { listCows, listReadings, saveReading } from '../models/cowModel.js';
import { validateReading } from '../services/telemetryService.js';
import { validId } from '../utils/validation.js';
export async function getCows(req, res) { res.json(await listCows()); }
export async function getReadings(req, res) {
    const { id } = req.params;
    if (!validId(id)) return res.status(400).json({ error: 'Invalid ID' });
    res.json(await listReadings(id));
}
export async function ingestReading(req, res) {
    const data = validateReading(req.body);
    await saveReading(data);
    res.status(201).json({ ok: true, reading: data });
}
