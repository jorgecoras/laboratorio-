from fastapi import APIRouter, HTTPException
from ml.train import entrenar
import json
import os

router = APIRouter(prefix="/model", tags=["modelo"])

METRICS_PATH = os.path.join(os.path.dirname(__file__), "../ml/metrics.json")


@router.get("/metrics")
def obtener_metricas():
    if not os.path.exists(METRICS_PATH):
        raise HTTPException(status_code=404, detail="No hay métricas disponibles. Ejecuta /retrain.")
    with open(METRICS_PATH) as f:
        return json.load(f)


@router.post("/retrain")
def reentrenar():
    try:
        metricas = entrenar()
        return {"mensaje": "Modelo reentrenado exitosamente.", "metricas": metricas}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
