import React from 'react';
import usePrediction from '../../hooks/usePrediction.js';
export default function AIPanel({ cowId }) {
    const { data, error } = usePrediction(cowId);
    const stale = data && Date.now() - Date.parse(data.predictionTime) > 10 * 60000;
    return <section className="panel"><h2>AI health and estrus monitoring</h2>{error ? <p>{error}</p> : !data ? <p>Waiting for AI analysis.</p> : <><p><strong>{stale ? 'Prediction outdated — ' : ''}{data.estrusStatus}</strong></p><p>Motion: {data.motionPercentage == null ? 'Unavailable' : data.motionPercentage.toFixed(1) + '%'} · {data.motionStatus}</p><p>Model score: {data.estrusScore == null ? 'Insufficient history' : (data.estrusScore * 100).toFixed(1) + '% (uncalibrated)'}</p><p>Health warnings: {data.healthWarning}</p><small>Window ended: {new Date(data.predictionTime).toLocaleString()}</small></>}</section>;
}
