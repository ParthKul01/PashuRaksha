import { getPrediction } from '../models/predictionModel.js';
import { validId } from '../utils/validation.js';
export async function latestPrediction(req, res) {
    if (!validId(req.params.id)) return res.status(400).json({ error: 'Invalid ID' });
    res.json(await getPrediction(req.params.id));
}
