from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import joblib
import numpy as np
import pandas as pd
import os

router = APIRouter(prefix="/predict", tags=["prediccion"])

MODEL_PATH = os.path.join(os.path.dirname(__file__), "../ml/model.joblib")

# Paquete cacheado; se recarga si /model/retrain reescribe el archivo
_cache = {"mtime": None, "paquete": None}


def get_modelo():
    if not os.path.exists(MODEL_PATH):
        raise HTTPException(status_code=503, detail="Modelo no entrenado. Ejecuta /retrain primero.")
    mtime = os.path.getmtime(MODEL_PATH)
    if _cache["paquete"] is None or _cache["mtime"] != mtime:
        _cache["paquete"] = joblib.load(MODEL_PATH)
        _cache["mtime"] = mtime
    return _cache["paquete"]


class PredictRequest(BaseModel):
    anio_final: int
    mes_final: int
    num_version: int = 1
    ruc_tipo: int = 0
    num_parametros: int = 5
    num_matrices: int = 1
    num_muestras: int = 1
    num_partidas: int = 5
    len_texto: int = 5000
    # Parámetros individuales (0/1)
    ph: int = 0
    dbo: int = 0
    dqo: int = 0
    conductividad: int = 0
    oxigeno_disuelto: int = 0
    solidos_totales: int = 0
    coliformes: int = 0
    arsenico: int = 0
    plomo: int = 0
    cadmio: int = 0
    mercurio: int = 0
    cromo: int = 0
    zinc: int = 0
    cobre: int = 0
    hierro: int = 0
    hidrocarburos: int = 0
    tph: int = 0
    material_part: int = 0
    ruido: int = 0
    # Matrices ambientales (0/1)
    agua_superficial: int = 0
    agua_subterranea: int = 0
    agua_residual: int = 0
    suelo: int = 0
    sedimento: int = 0
    aire: int = 0
    efluente: int = 0


class PredictResponse(BaseModel):
    monto_estimado: float
    modelo_usado: str
    advertencia: str | None = None


def _vector_features(req: "PredictRequest", features: list[str]) -> np.ndarray:
    datos = req.model_dump()
    valores = []
    for nombre in features:
        if nombre == "log_len_texto":
            valores.append(np.log1p(req.len_texto))
        elif nombre == "partidas_x_muestras":
            valores.append(req.num_partidas * req.num_muestras)
        else:
            valores.append(datos.get(nombre, 0))
    return pd.DataFrame([valores], columns=features)


@router.post("/cotizacion", response_model=PredictResponse)
def predecir_cotizacion(req: PredictRequest):
    paquete = get_modelo()
    modelo = paquete["modelo"]
    pred = modelo.predict(_vector_features(req, paquete["features"]))[0]

    if paquete.get("usar_log", False):
        pred = np.expm1(pred)
    if "mediana" in paquete:
        pred = paquete.get("shrink", 1.0) * pred + (1 - paquete.get("shrink", 1.0)) * paquete["mediana"]
    monto = float(max(pred, 0))
    if "clip_low" in paquete:
        monto = max(monto, float(paquete["clip_low"]))
    if paquete.get("clip_high") is not None:
        monto = min(monto, float(paquete["clip_high"]))

    advertencia = None
    if monto >= 500000:
        advertencia = "Monto estimado muy alto, verificar features."

    return PredictResponse(
        monto_estimado=round(monto, 2),
        modelo_usado=type(modelo).__name__,
        advertencia=advertencia,
    )
