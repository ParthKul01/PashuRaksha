import pandas as pd
from app import predict, Request
import json
from pathlib import Path
p=Path(__file__).with_name('PashuRaksha_Updated_200000.csv')
d=pd.read_csv(p); d.timestamp=pd.to_datetime(d.timestamp,utc=True)
# Choose a simulated event with enough prior history; replay a complete 38-hour window.
for cow,b in d.groupby('cow_id'):
    e=b[b.estrus_label.eq(1)]
    if e.empty: continue
    end=(e.timestamp.min()+pd.Timedelta(hours=7)).ceil('5min')
    if end-b.timestamp.min()<pd.Timedelta(hours=20) or end>b.timestamp.max(): continue
    b=b[(b.timestamp>=end-pd.Timedelta(hours=38)) & (b.timestamp<end)]
    rows=[]
    for r in b.itertuples():
        rows.append(dict(lastUpdated=r.timestamp.isoformat(),temperature=r.temperature_c,temperatureType='skin',heartRate=r.heart_rate_bpm,motionX=r.accel_x_m_s2,motionY=r.accel_y_m_s2,motionZ=r.accel_z_m_s2,gyroX=r.gyro_x_deg_s,gyroY=r.gyro_y_deg_s,gyroZ=r.gyro_z_deg_s,temperatureValid=bool(r.temperature_valid),heartRateValid=bool(r.heart_rate_valid),motionValid=bool(r.motion_valid)))
    req=Request(cowId=cow,asOf=end.isoformat(),readings=rows)
    print(json.dumps(predict(req),indent=2)); break
else: raise RuntimeError('No suitable event')
