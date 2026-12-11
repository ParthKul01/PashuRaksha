import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
export default function Trend({
    rows,
    field,
    title,
    unit,
    color
}) {
    return (
        <section className="panel">

            <h2>{title}</h2>

            {rows.some(r => Number.isFinite(r[field])) ? (

                <ResponsiveContainer
                    width="100%"
                    height={230}
                >
                    <LineChart
                        data={rows.map(r => ({
                            ...r,
                            time: r.lastUpdated
                                ? new Date(r.lastUpdated).toLocaleTimeString()
                                : ''
                        }))}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="time"
                            minTickGap={35}
                            tick={{ fontSize: 11 }}
                        />

                        <YAxis
                            width={45}
                            unit={unit}
                            tick={{ fontSize: 11 }}
                            domain={['auto', 'auto']}
                        />

                        <Tooltip />

                        <Line
                            type="monotone"
                            dataKey={field}
                            stroke={color}
                            strokeWidth={2}
                            dot={rows.length === 1}
                            connectNulls={false}
                        />

                    </LineChart>
                </ResponsiveContainer>

            ) : (

                <div className="empty">
                    No historical readings yet.
                </div>

            )}

        </section>
    );
}
