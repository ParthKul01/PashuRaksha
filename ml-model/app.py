from fastapi import FastAPI
from routes.api import router
# Compatibility exports for test_model.py and existing callers.
from schemas.prediction import Request
from controllers.prediction_controller import predict, health

app = FastAPI(title='PashuRaksha AI')
app.include_router(router)
from demo_api import router as demo_router

app.include_router(demo_router)