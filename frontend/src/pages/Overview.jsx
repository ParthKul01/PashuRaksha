import React from 'react';
import SensorMetrics from '../components/sensors/SensorMetrics.jsx';
import SensorTrends from '../components/charts/SensorTrends.jsx';
import AIPanel from '../components/ai/AIPanel.jsx';
import Location from '../components/map/Location.jsx';
export default function Overview({ cows, cow, id, rows, location, locationError, locationStatus }) {
    return <>
        <div className="summary">
            <div><small>Registered cattle</small><strong>{cows.length}</strong></div>
            <div><small>Selected device</small><strong>{cow?.deviceId || '—'}</strong></div>
            <div><small>Browser location status</small><strong>{locationStatus}</strong></div>
        </div>
        <SensorMetrics cow={cow} />
        <AIPanel cowId={id} />
        <Location location={location} locationError={locationError} />
        <SensorTrends rows={rows} />
    </>;
}
