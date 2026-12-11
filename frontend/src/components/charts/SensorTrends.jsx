import React from 'react';
import Trend from './Trend.jsx';
export default function SensorTrends({ rows }) {
    return (

        <div className="charts">

            <Trend
                rows={rows}
                field="temperature"
                title="Temperature history"
                unit="°"
                color="#d97706"
            />

            <Trend
                rows={rows}
                field="heartRate"
                title="Heart rate history"
                unit=""
                color="#dc5656"
            />

            <Trend
                rows={rows}
                field="motionX"
                title="Motion X history (m/s²)"
                unit=""
                color="#397bc8"
            />

        </div>

    );
}
