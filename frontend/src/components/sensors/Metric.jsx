import React from 'react';
export default function Metric({
    icon: Icon,
    label,
    value,
    detail,
    color
}) {
    return (
        <div className="panel metric">

            <div className="metric-label">
                <span
                    style={{
                        color,
                        background: color + '15'
                    }}
                >
                    <Icon size={23} />
                </span>

                {label}
            </div>

            <strong>{value}</strong>

            <small>{detail}</small>

        </div>
    );
}
