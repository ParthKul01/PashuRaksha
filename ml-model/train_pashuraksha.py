"""PashuRaksha prototype training; synthetic data only."""
from pathlib import Path
import numpy as np
import pandas as pd
import joblib
import sklearn
import xgboost
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, f1_score, precision_score, recall_score, accuracy_score, average_precision_score, confusion_matrix
from xgboost import XGBClassifier

RAW = Path('PashuRaksha_Updated_200000.csv')
FIVE = Path('PashuRaksha_Updated_5min.csv')
OUT = Path('pashuraksha_training_results')
OUT.mkdir(exist_ok=True)

def build_features(raw):
    d = raw.copy()
    d['timestamp'] = pd.to_datetime(d.timestamp, utc=True)
    d = d.sort_values(['cow_id','timestamp']).drop_duplicates(['cow_id','timestamp'])
    for value, flag in [('temperature_c','temperature_valid'),('heart_rate_bpm','heart_rate_valid')]:
        d[value] = pd.to_numeric(d[value], errors='coerce').where(d[flag].eq(True))
    a = np.linalg.norm(d[['accel_x_m_s2','accel_y_m_s2','accel_z_m_s2']],axis=1)
    g = np.linalg.norm(d[['gyro_x_deg_s','gyro_y_deg_s','gyro_z_deg_s']],axis=1)
    d['motion_percentage'] = np.round(100*(.6*np.clip(abs(a-9.81)/4,0,1)+.4*np.clip(g/120,0,1)),2)
    d.loc[~d.motion_valid.eq(True),'motion_percentage'] = np.nan
    d['high_motion'] = (d.motion_percentage>60).astype(float).where(d.motion_percentage.notna())
    d['window_start'] = d.timestamp.dt.floor('5min')
    agg = d.groupby(['cow_id','window_start']).agg(
        temperature_mean=('temperature_c','mean'), temperature_max=('temperature_c','max'), temperature_min=('temperature_c','min'),
        heart_rate_mean=('heart_rate_bpm','mean'), heart_rate_max=('heart_rate_bpm','max'), heart_rate_min=('heart_rate_bpm','min'),
        motion_mean=('motion_percentage','mean'), motion_max=('motion_percentage','max'), motion_std=('motion_percentage','std'),
        high_motion_fraction=('high_motion','mean'), valid_temperature=('temperature_c','count'), valid_heart_rate=('heart_rate_bpm','count'), valid_motion=('motion_percentage','count')).reset_index()
    # Explicitly insert missing time windows, so gaps cannot count as sustained activity.
    parts=[]
    for cow, block in agg.groupby('cow_id'):
        idx=pd.date_range(block.window_start.min(),block.window_start.max(),freq='5min')
        b=block.set_index('window_start').reindex(idx).rename_axis('window_start').reset_index()
        b['cow_id']=cow
        parts.append(b)
    f=pd.concat(parts,ignore_index=True)
    f['prediction_time']=f.window_start+pd.Timedelta(minutes=5)
    f['valid_window']=f[['valid_temperature','valid_heart_rate','valid_motion']].ge(4).all(axis=1)
    base=['temperature_mean','temperature_max','temperature_min','heart_rate_mean','heart_rate_max','heart_rate_min','motion_mean','motion_max','motion_std','high_motion_fraction']
    for prefix,count in [("temperature","valid_temperature"),("heart_rate","valid_heart_rate"),("motion","valid_motion")]:
        cols=[c for c in base if c.startswith(prefix+"_")]
        if prefix=="motion": cols.append("high_motion_fraction")
        f.loc[~f[count].ge(4),cols]=np.nan
    f['motion_status']=np.select([f.motion_mean.isna(),f.motion_mean<=20,f.motion_mean<=60],['Unknown','Resting','Active'],default='Highly Active')
    features=base.copy()
    # Reference from 7 to 31 hours before current window; excludes recent candidate event.
    # Allow 6 hours of earlier valid reference data, require more in production.
    for col in ['temperature_mean','heart_rate_mean','motion_mean']:
        b=col+'_baseline'
        f[b]=f.groupby('cow_id')[col].transform(lambda s:s.shift(84).rolling(288,min_periods=72).median())
        dev=col+'_deviation'; f[dev]=f[col]-f[b]; features.append(dev)
    # Persistence requires concurrent moderately raised temperature, pulse and high motion.
    valid=f.valid_window & f[['temperature_mean_deviation','heart_rate_mean_deviation']].notna().all(axis=1)
    f['joint_elevated']=((f.temperature_mean_deviation>=.25)&(f.heart_rate_mean_deviation>=5)&(f.motion_mean>60)).astype(float).where(valid)
    for w in [6,12,36,72,84]:
        for col in ['temperature_mean','heart_rate_mean','motion_mean','high_motion_fraction','joint_elevated']:
            name=f'{col}_{w*5}min'
            f[name]=f.groupby('cow_id')[col].transform(lambda s:s.rolling(w,min_periods=int(np.ceil(.9*w))).mean())
            features.append(name)
        f[f'coverage_{w}']=f.groupby('cow_id').valid_window.transform(lambda s:s.rolling(w,min_periods=w).sum())/w
        # For the rule use all expected windows as denominator, not just observed windows.
        f[f'joint_fraction_{w}']=f.groupby('cow_id').joint_elevated.transform(lambda s:s.fillna(0).rolling(w,min_periods=w).sum())/w
        f[f'joint_coverage_{w}']=f.groupby('cow_id').joint_elevated.transform(lambda s:s.notna().rolling(w,min_periods=w).sum())/w
    return f,features


def warnings(row):
    messages=[]
    for value, count, baseline, delta, title, limit in [
        ('temperature_mean','valid_temperature','temperature_mean_baseline','temperature_mean_deviation','Temperature',1.5),
        ('heart_rate_mean','valid_heart_rate','heart_rate_mean_baseline','heart_rate_mean_deviation','Heart rate',20)]:
        if pd.isna(row[count]) or row[count]<4 or pd.isna(row[value]): messages.append(title+' data unavailable')
        elif pd.isna(row[baseline]): messages.append(title+' baseline unavailable')
        elif row[delta]>=limit: messages.append('Elevated '+title.lower()+' detected')
        elif row[delta]<=-limit: messages.append('Unusually low '+title.lower()+' detected')
    if pd.isna(row.motion_mean): messages.append('Motion data unavailable')
    elif row.motion_mean>60: messages.append('High activity detected')
    elif pd.notna(row.motion_mean_180min) and row.motion_mean_180min<5: messages.append('Prolonged very low activity; check animal and sensor')
    return ' | '.join(messages) or 'No configured anomaly detected'


def decision(row, threshold):
    if not row.valid_window or pd.isna(row.estrus_score): return 'Insufficient data'
    if abs(row.temperature_mean_deviation)>=1.5 or abs(row.heart_rate_mean_deviation)>=20: return 'Health warning takes priority'
    if pd.isna(row.joint_coverage_72) or row.joint_coverage_72<.9: return 'Insufficient six-hour history'
    if row.estrus_score>=threshold and row.joint_fraction_72>=.75: return 'Potential estrus detected'
    if row.estrus_score>=threshold and row.joint_fraction_36>=.6: return 'Possible estrus signs'
    if row.estrus_score>=threshold: return 'Monitoring required'
    return 'No estrus pattern detected'


def metrics(y,p):
    return dict(accuracy=accuracy_score(y,p>=.5),precision=precision_score(y,p>=.5,zero_division=0),recall=recall_score(y,p>=.5,zero_division=0),f1=f1_score(y,p>=.5,zero_division=0),average_precision=average_precision_score(y,p))


def main():
    raw=pd.read_csv(RAW)
    print('Raw shape:',raw.shape,'Missing values:',raw.isna().sum().to_dict())
    f,features=build_features(raw)
    # Use supplied 5-minute file for targets only; regenerate every feature from raw measurements.
    labels=pd.read_csv(FIVE,usecols=['cow_id','window_start','estrus_label','health_anomaly_label'])
    labels.window_start=pd.to_datetime(labels.window_start,utc=True)
    f=f.merge(labels,on=['cow_id','window_start'],how='left',validate='one_to_one')
    f=f.merge(raw.assign(timestamp=pd.to_datetime(raw.timestamp,utc=True)).assign(window_start=lambda x:x.timestamp.dt.floor('5min')).sort_values('timestamp').groupby(['cow_id','window_start']).event_id.last().reset_index(),on=['cow_id','window_start'],how='left')
    eligible=f.valid_window & f.coverage_84.ge(.9) & f[features].notna().all(axis=1) & f.estrus_label.notna()
    data=f.loc[eligible].copy()
    cow_labels=data.groupby('cow_id').estrus_label.max()
    tr,rest=train_test_split(cow_labels.index,test_size=.30,random_state=42,stratify=cow_labels)
    va,te=train_test_split(rest,test_size=.5,random_state=42,stratify=cow_labels.loc[rest])
    train,val,test=[data[data.cow_id.isin(ids)] for ids in (tr,va,te)]
    print('Cows train/validation/test:',len(tr),len(va),len(te),'Rows:',len(train),len(val),len(test))
    X,y=train[features],train.estrus_label.astype(int)
    models={'Random Forest':RandomForestClassifier(n_estimators=200,max_depth=15,min_samples_leaf=5,class_weight='balanced',random_state=42,n_jobs=2), 'XGBoost':XGBClassifier(n_estimators=300,max_depth=5,learning_rate=.05,subsample=.8,colsample_bytree=.8,scale_pos_weight=(y==0).sum()/(y==1).sum(),eval_metric='logloss',random_state=42,n_jobs=2)}
    results={}
    for name,model in models.items():
        model.fit(X,y)
        p=model.predict_proba(val[features])[:,1]
        results[name]=metrics(val.estrus_label,p)
        print(name,results[name])
    best=max(results,key=lambda k:results[k]['f1']); model=models[best]
    threshold=.70 # fixed prototype policy, not tuned on test set
    p=model.predict_proba(test[features])[:,1]
    print('Selected:',best,'Held-out model metrics:',metrics(test.estrus_label,p))
    print(classification_report(test.estrus_label,p>=.5,labels=[0,1],zero_division=0))
    print('Confusion matrix:',confusion_matrix(test.estrus_label,p>=.5,labels=[0,1]))
    # Preserve all test time windows, including invalid windows, for chronological alert evaluation.
    out=f[f.cow_id.isin(te)].copy(); out['estrus_score']=np.nan
    ok=eligible.loc[out.index]; out.loc[ok,'estrus_score']=model.predict_proba(out.loc[ok,features])[:,1]
    out['health_warning']=out.apply(warnings,axis=1)
    out['estrus_status']=out.apply(decision,axis=1,args=(threshold,))
    alert=out.estrus_status.eq('Potential estrus detected'); known=out.estrus_label.notna()
    print('Final alert metrics (all labelled test windows):',dict(precision=precision_score(out.loc[known,'estrus_label'],alert[known],zero_division=0),recall=recall_score(out.loc[known,'estrus_label'],alert[known],zero_division=0),false_alert_windows=int((alert & out.estrus_label.eq(0)).sum())))
    events=[]
    for (cow,eid),b in out[out.estrus_label.eq(1)].groupby(['cow_id','event_id']):
        hit=b[b.estrus_status.eq('Potential estrus detected')]
        events.append(dict(cow_id=cow,event_id=eid,detected=not hit.empty,delay_minutes=(hit.prediction_time.iloc[0]-b.window_start.iloc[0]).total_seconds()/60 if not hit.empty else np.nan))
    pd.DataFrame(events).to_csv(OUT/'event_evaluation.csv',index=False)
    pd.DataFrame(results).T.to_csv(OUT/'validation_metrics.csv')
    out.to_csv(OUT/'test_predictions.csv',index=False)
    joblib.dump(dict(model=model,features=features,model_name=best,threshold=threshold,trained_on_synthetic_data=True,sklearn_version=sklearn.__version__,xgboost_version=xgboost.__version__),OUT/'pashuraksha_estrus_model.joblib')
    print('Saved results to',OUT)

if __name__=='__main__':
    main()
