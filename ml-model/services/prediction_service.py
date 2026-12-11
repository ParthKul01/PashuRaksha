import numpy as np
import pandas as pd
from fastapi import HTTPException
from train_pashuraksha import build_features, warnings, decision
from models.model_loader import bundle
from schemas.prediction import Request

def predict(req: Request):
    if len(req.readings)>10000: raise HTTPException(400,'Too many readings')
    end=pd.to_datetime(req.asOf,utc=True).floor('5min')
    records=[]
    for r in req.readings:
        t=pd.to_datetime(r.get('lastUpdated'),utc=True,errors='coerce')
        if pd.isna(t) or not end-pd.Timedelta(hours=38)<=t<end: continue
        def number(k):
            v=r.get(k)
            return float(v) if isinstance(v,(int,float)) and not isinstance(v,bool) and np.isfinite(v) else np.nan
        d={'cow_id':req.cowId,'timestamp':t,'temperature_c':number('temperature'),'heart_rate_bpm':number('heartRate')}
        for axis in 'xyz':
            d[f'accel_{axis}_m_s2']=number('motion'+axis.upper()); d[f'gyro_{axis}_deg_s']=number('gyro'+axis.upper())
        d['temperature_valid']=r.get('temperatureType')=='skin' and r.get('temperatureValid') is True and np.isfinite(d['temperature_c'])
        d['heart_rate_valid']=r.get('heartRateValid') is True and np.isfinite(d['heart_rate_bpm'])
        d['motion_valid']=r.get('motionValid') is True and all(np.isfinite(d[k]) for k in d if k.startswith(('accel_','gyro_')))
        records.append(d)
    base={'cowId':req.cowId,'predictionTime':end.isoformat(),'trainedOnSyntheticData':True,'estrusScore':None,'motionPercentage':None,'motionStatus':'Unknown'}
    if not records: return {**base,'estrusStatus':'Insufficient data','healthWarning':'No valid history received'}
    raw=pd.DataFrame(records).sort_values('timestamp').assign(minute=lambda x:x.timestamp.dt.floor('min')).drop_duplicates('minute',keep='last').drop(columns='minute')
    f,features=build_features(raw)
    latest=f[f.prediction_time.eq(end)]
    if latest.empty: return {**base,'estrusStatus':'Insufficient data','healthWarning':'Latest five-minute window unavailable'}
    row=latest.iloc[0].copy(); row['estrus_score']=np.nan
    if bool(row.valid_window) and row.coverage_84>=.9 and row[bundle['features']].notna().all():
        row['estrus_score']=float(bundle['model'].predict_proba(latest[bundle['features']])[:,1][0])
    return {**base,'estrusScore':float(row.estrus_score) if pd.notna(row.estrus_score) else None,'motionPercentage':float(row.motion_mean) if pd.notna(row.motion_mean) else None,'motionStatus':row.motion_status,'estrusStatus':decision(row,bundle['threshold']),'healthWarning':warnings(row),'validWindow':bool(row.valid_window)}
