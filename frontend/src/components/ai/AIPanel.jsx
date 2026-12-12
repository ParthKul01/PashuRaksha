
import React, { useState } from 'react';

import {
    Brain,
    Play,
    Activity,
    AlertCircle,
    Thermometer,
    HeartPulse,
    CheckCircle
} from 'lucide-react';

import usePrediction from '../../hooks/usePrediction.js';

// =====================================================
// API CONFIGURATION
// =====================================================

const api = import.meta.env.VITE_API_URL || '';

// =====================================================
// NUMBER FORMATTING
// =====================================================

function format(value, digits = 2) {
    return typeof value === 'number' &&
        Number.isFinite(value)
        ? value.toFixed(digits)
        : 'Unavailable';
}

// =====================================================
// AI PANEL COMPONENT
// =====================================================

export default function AIPanel({ cowId }) {

    // Existing live AI prediction

    const { data, error } = usePrediction(cowId);

    const stale =
        data &&
        Date.now() - Date.parse(data.predictionTime)
        > 10 * 60000;

    // AI testing state

    const [activeMode, setActiveMode] =
        useState('live');

    const [testResult, setTestResult] =
        useState(null);

    const [loading, setLoading] =
        useState(false);

    const [testError, setTestError] =
        useState('');

    // =================================================
    // RUN ACTUAL XGBOOST TEST PREDICTION
    // =================================================

    async function runPrediction() {

        setLoading(true);
        setTestError('');
        setTestResult(null);

        try {

            const response = await fetch(
                `${api}/api/ai/demo-predict`
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error ||
                    'AI prediction failed'
                );
            }

            if (!result.input || !result.output) {
                throw new Error(
                    'Invalid prediction response'
                );
            }

            setTestResult(result);

        } catch (err) {

            setTestError(err.message);

        } finally {

            setLoading(false);
        }
    }

    // =================================================
    // EXTRACT MODEL INPUT AND OUTPUT
    // =================================================

    const input = testResult?.input;

    const output = testResult?.output;

    const latest = input?.latestReading;

    const score =
        typeof output?.estrusScore === 'number' &&
            Number.isFinite(output.estrusScore)
            ? output.estrusScore * 100
            : null;

    const parameters = [
        ['Skin temperature', latest?.temperature, '°C'],
        ['Heart rate', latest?.heartRate, 'BPM'],

        ['Accelerometer X', latest?.motionX, 'm/s²'],
        ['Accelerometer Y', latest?.motionY, 'm/s²'],
        ['Accelerometer Z', latest?.motionZ, 'm/s²'],

        ['Gyroscope X', latest?.gyroX, '°/s'],
        ['Gyroscope Y', latest?.gyroY, '°/s'],
        ['Gyroscope Z', latest?.gyroZ, '°/s']
    ];

    // =================================================
    // SHARED STYLES
    // =================================================

    const gridStyle = {
        display: 'grid',
        gridTemplateColumns:
            'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '12px',
        margin: '16px 0'
    };

    const cardStyle = {
        padding: '16px',
        border: '1px solid #dce5df',
        borderRadius: '10px',
        background: '#ffffff'
    };

    const tabStyle = (mode) => ({
        padding: '10px 18px',
        border: '1px solid #176344',
        borderRadius: '8px',
        cursor: 'pointer',
        fontWeight: 600,
        background:
            activeMode === mode
                ? '#176344'
                : '#ffffff',
        color:
            activeMode === mode
                ? '#ffffff'
                : '#176344'
    });

    // =================================================
    // MAIN AI PANEL
    // =================================================

    return (

        <section className="panel">

            <h2 style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
            }}>
                <Brain size={22} />
                AI Health and Estrus Monitoring
            </h2>

            {/* MODE SELECTION */}

            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                margin: '18px 0'
            }}>

                <button
                    type="button"
                    style={tabStyle('live')}
                    onClick={() => setActiveMode('live')}
                >
                    Live Monitoring
                </button>

                <button
                    type="button"
                    style={tabStyle('test')}
                    onClick={() => setActiveMode('test')}
                >
                    AI Model Testing
                </button>

            </div>

            {/* =========================================
                LIVE AI MONITORING
            ========================================== */}

            {activeMode === 'live' && (

                <div>

                    <p className="muted">
                        Predictions using live
                        Firestore sensor readings.
                    </p>

                    {error ? (

                        <p style={{ color: '#dc2626' }}>
                            {error}
                        </p>

                    ) : !data ? (

                        <p>Waiting for AI analysis.</p>

                    ) : (

                        <>

                            <p>
                                <strong>
                                    {stale
                                        ? 'Prediction outdated — '
                                        : ''}

                                    {data.estrusStatus}
                                </strong>
                            </p>

                            <p>
                                Motion:
                                {' '}
                                {data.motionPercentage == null
                                    ? 'Unavailable'
                                    : format(
                                        data.motionPercentage,
                                        1
                                    ) + '%'}

                                {' · '}

                                {data.motionStatus}
                            </p>

                            <p>
                                Model score:
                                {' '}
                                {data.estrusScore == null
                                    ? 'Insufficient history'
                                    : format(
                                        data.estrusScore * 100,
                                        1
                                    ) + '% (uncalibrated)'}
                            </p>

                            <p>
                                Health warnings:
                                {' '}{data.healthWarning}
                            </p>

                            <small>
                                Window ended:
                                {' '}
                                {data.predictionTime
                                    ? new Date(
                                        data.predictionTime
                                    ).toLocaleString()
                                    : 'Unavailable'}
                            </small>

                        </>

                    )}

                </div>

            )}

            {/* =========================================
                AI MODEL TESTING
            ========================================== */}

            {activeMode === 'test' && (

                <div>

                    <h3> XGBoost Model Testing </h3>

                    <p className="muted">
                        Execute the trained XGBoost model
                        using historical synthetic cattle
                        sensor readings.
                    </p>

                    {/* RUN PREDICTION BUTTON */}

                    <button
                        type="button"
                        className="btn"
                        onClick={runPrediction}
                        disabled={loading}
                        style={{
                            margin: '16px 0',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            opacity: loading ? 0.6 : 1
                        }}
                    >

                        <Play size={17} />

                        {loading
                            ? 'Processing sensor data...'
                            : 'Run AI Prediction'}

                    </button>

                    {/* ERROR MESSAGE */}

                    {testError && (

                        <div className="notice">

                            <AlertCircle size={18} />

                            {testError}

                        </div>

                    )}

                    {/* INITIAL MESSAGE */}

                    {!testResult &&
                        !loading &&
                        !testError && (

                            <div className="empty">
                                Click Run AI Prediction to
                                load historical input parameters
                                and generate the prediction.
                            </div>

                        )}

                    {/* =================================
                        MODEL INPUT PARAMETERS
                    ================================== */}

                    {testResult && (

                        <>

                            <h3 style={{ marginTop: 20 }}>
                                Model Input Parameters
                            </h3>

                            <div style={gridStyle}>

                                <div style={cardStyle}>
                                    <small>Cattle ID</small>
                                    <h3>{input.cowId}</h3>
                                </div>

                                <div style={cardStyle}>
                                    <small>Historical coverage</small>
                                    <h3>
                                        {input.historyHours} hours
                                    </h3>
                                </div>

                                <div style={cardStyle}>
                                    <small>Total input records</small>
                                    <h3>
                                        {input.totalReadings}
                                    </h3>
                                </div>

                                <div style={cardStyle}>
                                    <small>Algorithm</small>
                                    <h3>XGBoost</h3>
                                </div>

                            </div>

                            <p className="muted">
                                Prediction timestamp:
                                {' '}
                                {new Date(
                                    input.predictionTime
                                ).toLocaleString()}
                            </p>

                            {/* LATEST SENSOR INPUT */}

                            <h3 style={{ marginTop: 20 }}>
                                Latest Historical Sensor Reading
                            </h3>

                            <div style={gridStyle}>

                                {parameters.map(
                                    ([label, value, unit]) => (

                                        <div
                                            key={label}
                                            style={cardStyle}
                                        >

                                            <small>{label}</small>

                                            <h3 style={{
                                                margin: '8px 0',
                                                color: '#176344'
                                            }}>
                                                {format(value)}
                                                {' '}{unit}
                                            </h3>

                                        </div>

                                    ))}

                            </div>

                            {/* SENSOR VALIDITY */}

                            <h3>Input Data Validity</h3>

                            <div style={gridStyle}>

                                <div style={cardStyle}>

                                    <Thermometer
                                        size={20}
                                        color="#d97706"
                                    />

                                    <p>Temperature</p>

                                    <strong>
                                        {latest?.temperatureValid
                                            ? 'Valid'
                                            : 'Invalid'}
                                    </strong>

                                </div>

                                <div style={cardStyle}>

                                    <HeartPulse
                                        size={20}
                                        color="#dc5656"
                                    />

                                    <p>Heart rate</p>

                                    <strong>
                                        {latest?.heartRateValid
                                            ? 'Valid'
                                            : 'Invalid'}
                                    </strong>

                                </div>

                                <div style={cardStyle}>

                                    <Activity
                                        size={20}
                                        color="#397bc8"
                                    />

                                    <p>Motion</p>

                                    <strong>
                                        {latest?.motionValid
                                            ? 'Valid'
                                            : 'Invalid'}
                                    </strong>

                                </div>

                            </div>

                            {/* =================================
                                AI PREDICTION OUTPUT
                            ================================== */}

                            <h3 style={{ marginTop: 25 }}>
                                AI Prediction Output
                            </h3>

                            <div style={{
                                background: '#edf7f0',
                                border: '1px solid #c8e6d0',
                                padding: '22px',
                                borderRadius: '12px',
                                marginTop: '15px'
                            }}>

                                <small>
                                    XGBoost Estrus Prediction Score
                                </small>

                                <h1 style={{
                                    fontSize: '42px',
                                    color: '#176344',
                                    margin: '10px 0'
                                }}>

                                    {score === null
                                        ? 'Unavailable'
                                        : `${score.toFixed(2)}%`}

                                </h1>

                                {/* SCORE PROGRESS BAR */}

                                {score !== null && (

                                    <div style={{
                                        height: '12px',
                                        background: '#dce5df',
                                        borderRadius: '10px',
                                        overflow: 'hidden',
                                        marginBottom: '20px'
                                    }}>

                                        <div style={{
                                            width: `${Math.max(
                                                0,
                                                Math.min(100, score)
                                            )
                                                }%`,
                                            height: '100%',
                                            background: '#176344',
                                            borderRadius: '10px'
                                        }} />

                                    </div>

                                )}

                                <h2 style={{
                                    color: '#176344'
                                }}>
                                    {output.estrusStatus}
                                </h2>

                                <div style={gridStyle}>

                                    <div style={cardStyle}>

                                        <small>
                                            Motion percentage
                                        </small>

                                        <h3>
                                            {output.motionPercentage == null
                                                ? 'Unavailable'
                                                : format(
                                                    output.motionPercentage
                                                ) + '%'}
                                        </h3>

                                    </div>

                                    <div style={cardStyle}>

                                        <small>Motion status</small>

                                        <h3>
                                            {output.motionStatus}
                                        </h3>

                                    </div>

                                    <div style={cardStyle}>

                                        <small>
                                            Historical window
                                        </small>

                                        <h3>
                                            {output.validWindow
                                                ? 'Valid'
                                                : 'Invalid'}
                                        </h3>

                                    </div>

                                </div>

                                <p>

                                    <AlertCircle size={18} />

                                    {' '}Health warning:
                                    {' '}

                                    <strong>
                                        {output.healthWarning}
                                    </strong>

                                </p>

                                <p style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '7px'
                                }}>

                                    {output.validWindow
                                        ? <CheckCircle size={18} />
                                        : <AlertCircle size={18} />}

                                    {output.validWindow
                                        ? 'Historical data window validated'
                                        : 'Historical data window insufficient'}

                                </p>

                            </div>

                            {/* HISTORICAL INPUT TABLE */}

                            <h3 style={{ marginTop: 25 }}>
                                Recent Historical Input Records
                            </h3>

                            <div style={{
                                overflowX: 'auto',
                                marginTop: '12px'
                            }}>

                                <table style={{
                                    width: '100%',
                                    borderCollapse: 'collapse',
                                    textAlign: 'left',
                                    fontSize: '13px'
                                }}>

                                    <thead style={{
                                        background: '#eaf3ed'
                                    }}>

                                        <tr>

                                            {[
                                                'Timestamp',
                                                'Temp °C',
                                                'BPM',
                                                'Accel X',
                                                'Accel Y',
                                                'Accel Z',
                                                'Gyro X',
                                                'Gyro Y',
                                                'Gyro Z'
                                            ].map(label => (

                                                <th
                                                    key={label}
                                                    style={{
                                                        padding: 10
                                                    }}
                                                >
                                                    {label}
                                                </th>

                                            ))}

                                        </tr>

                                    </thead>

                                    <tbody>

                                        {(input.recentReadings || [])
                                            .map((r, i) => (

                                                <tr
                                                    key={i}
                                                    style={{
                                                        borderBottom:
                                                            '1px solid #dce5df'
                                                    }}
                                                >

                                                    <td style={{ padding: 10 }}>
                                                        {new Date(
                                                            r.lastUpdated
                                                        ).toLocaleString()}
                                                    </td>

                                                    {[
                                                        r.temperature,
                                                        r.heartRate,
                                                        r.motionX,
                                                        r.motionY,
                                                        r.motionZ,
                                                        r.gyroX,
                                                        r.gyroY,
                                                        r.gyroZ
                                                    ].map((value, j) => (

                                                        <td
                                                            key={j}
                                                            style={{
                                                                padding: 10
                                                            }}
                                                        >
                                                            {format(value)}
                                                        </td>

                                                    ))}

                                                </tr>

                                            ))}

                                    </tbody>

                                </table>

                            </div>

                            {/* RAW JSON OUTPUT */}

                            <details style={{
                                marginTop: '22px'
                            }}>

                                <summary style={{
                                    cursor: 'pointer',
                                    fontWeight: 600
                                }}>
                                    View Complete AI Output JSON
                                </summary>

                                <pre style={{
                                    background: '#101827',
                                    color: '#d1fae5',
                                    padding: '16px',
                                    borderRadius: '8px',
                                    overflowX: 'auto'
                                }}>

                                    {JSON.stringify(
                                        output,
                                        null,
                                        2
                                    )}

                                </pre>

                            </details>

                            <p
                                className="muted"
                                style={{ marginTop: 20 }}
                            >
                                Data source: Historical synthetic
                                dataset. Actual model inference;
                                not a live cattle diagnosis.
                                The model score is uncalibrated
                                and is not overall model accuracy.
                            </p>

                        </>

                    )}

                </div>

            )}

        </section>

    );
}
