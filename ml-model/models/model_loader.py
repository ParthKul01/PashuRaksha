from pathlib import Path
import joblib

bundle = joblib.load(Path(__file__).resolve().parents[1] / 'pashuraksha_estrus_model.joblib')
