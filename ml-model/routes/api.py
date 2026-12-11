from fastapi import APIRouter
from controllers.prediction_controller import health, predict

router = APIRouter()
router.add_api_route('/health', health, methods=['GET'])
router.add_api_route('/predict', predict, methods=['POST'])
