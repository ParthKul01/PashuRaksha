import React from 'react';
import SensorMetrics from '../components/sensors/SensorMetrics.jsx';
import SensorTrends from '../components/charts/SensorTrends.jsx';
import AIPanel from '../components/ai/AIPanel.jsx';
export default function Health({ cow, id, rows }) {
    return <><SensorMetrics cow={cow} /><AIPanel cowId={id} /><SensorTrends rows={rows} /></>;
}
