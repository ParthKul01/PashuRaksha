from models.model_loader import bundle
from schemas.prediction import Request
from services.prediction_service import predict as predict_service

def health():
    return {'ok': True, 'model': bundle['model_name'], 'syntheticTraining': True}

def predict(req: Request):
    return predict_service(req)
