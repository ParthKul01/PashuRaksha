import React from 'react';
import { Thermometer, HeartPulse, Activity } from 'lucide-react';
import Metric from './Metric.jsx';
import { val } from '../../utils/format.js';
export default function SensorMetrics({ cow }) {
    return (

        <div className="metrics">

            <Metric
                icon={Thermometer}
                label="Temperature"
                value={val(cow?.temperature, ' °C')}
                detail={
                    cow?.temperatureType === 'ambient'
                        ? 'Ambient temperature'
                        : cow?.temperatureType === 'skin'
                            ? 'Skin-surface estimate'
                            : 'Measurement type unknown'
                }
                color="#d97706"
            />

            <Metric
                icon={HeartPulse}
                label="Heart rate"
                value={val(cow?.heartRate, ' BPM')}
                detail="Sensor estimate · not a diagnosis"
                color="#dc5656"
            />

            <Metric
                icon={Activity}
                label="Motion"
                value={cow?.activity || '—'}
                detail={
                    `X ${val(cow?.motionX)} · ` +
                    `Y ${val(cow?.motionY)} · ` +
                    `Z ${val(cow?.motionZ)} m/s²`
                }
                color="#397bc8"
            />



        </div>

    );
}
