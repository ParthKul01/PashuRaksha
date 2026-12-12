
import pandas as pd
from pathlib import Path
from fastapi import APIRouter, HTTPException

router = APIRouter()


@router.get("/demo-predict")
def demo_predict():

    from app import predict, Request

    # Load existing synthetic dataset
    path = Path(__file__).with_name(
        "PashuRaksha_Updated_200000.csv"
    )

    if not path.exists():
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    d = pd.read_csv(path)

    d["timestamp"] = pd.to_datetime(
        d["timestamp"], utc=True
    )

    # Select a suitable historical estrus event
    for cow, b in d.groupby("cow_id"):

        b = b.sort_values("timestamp")

        e = b[b.estrus_label.eq(1)]

        if e.empty:
            continue

        end = (
            e.timestamp.min() +
            pd.Timedelta(hours=7)
        ).ceil("5min")

        if (
            end - b.timestamp.min()
            < pd.Timedelta(hours=20)
            or end > b.timestamp.max()
        ):
            continue

        # Extract historical sensor data
        b = b[
            (
                b.timestamp >=
                end - pd.Timedelta(hours=38)
            )
            & (b.timestamp < end)
        ]

        if b.empty:
            continue

        rows = []

        # Prepare inputs for the actual AI model
        for r in b.itertuples():

            rows.append({
                "lastUpdated": r.timestamp.isoformat(),

                "temperature": r.temperature_c,
                "temperatureType": "skin",

                "heartRate": r.heart_rate_bpm,

                "motionX": r.accel_x_m_s2,
                "motionY": r.accel_y_m_s2,
                "motionZ": r.accel_z_m_s2,

                "gyroX": r.gyro_x_deg_s,
                "gyroY": r.gyro_y_deg_s,
                "gyroZ": r.gyro_z_deg_s,

                "temperatureValid":
                    bool(r.temperature_valid),

                "heartRateValid":
                    bool(r.heart_rate_valid),

                "motionValid":
                    bool(r.motion_valid)
            })

        request = Request(
            cowId=str(cow),
            asOf=end.isoformat(),
            readings=rows
        )

        # Execute actual trained XGBoost model
        result = predict(request)

        # Convert input rows to JSON-compatible values
        input_rows = (
            pd.DataFrame(rows)
            .astype(object)
        )

        input_rows = input_rows.where(
            pd.notna(input_rows), None
        )

        # Return model inputs and generated output
        return {
            "source": "Synthetic historical test dataset",

            "input": {
                "cowId": str(cow),

                "predictionTime": end.isoformat(),

                "historyStart":
                    b.timestamp.min().isoformat(),

                "historyHours": round(
                    (
                        end - b.timestamp.min()
                    ).total_seconds() / 3600,
                    2
                ),

                "totalReadings": len(rows),

                "latestReading":
                    input_rows.iloc[-1].to_dict(),

                "recentReadings":
                    input_rows.tail(10).to_dict(
                        orient="records"
                    )
            },

            "output": result
        }

    raise HTTPException(
        status_code=404,
        detail="No suitable historical event found"
    )
