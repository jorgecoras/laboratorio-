from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import joblib
import numpy as np
import os

router = APIRouter(prefix="/predict", tags=["prediccion"])

MODEL_PATH = os.path.join(os.path.dirname(__file__), "../ml/model.joblib")

# Cargar modelo al iniciar
_modelo = None

def get_modelo():
    global _modelo
    if _modelo is None:
        if not os.path.exists(MODEL_PATH):
            raise HTTPException(status_code=503, detail="Modelo no entrenado. Ejecuta /retrain primero.")
        _modelo = joblib.load(MODEL_PATH)
    return _modelo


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


@router.post("/cotizacion", response_model=PredictResponse)
def predecir_cotizacion(req: PredictRequest):
    paquete = get_modelo()
    modelo   = paquete["modelo"]
    usar_log = paquete.get("usar_log", False)

    features = np.array([[
        req.anio_final,
        req.mes_final,
        req.num_version,
        req.ruc_tipo,
        req.num_parametros,
        req.num_matrices,
        req.num_muestras,
        req.num_partidas,
        req.len_texto,
        # parámetros individuales
        req.ph, req.dbo, req.dqo, req.conductividad, req.oxigeno_disuelto,
        req.solidos_totales, req.coliformes, req.arsenico, req.plomo, req.cadmio,
        req.mercurio, req.cromo, req.zinc, req.cobre, req.hierro,
        req.hidrocarburos, req.tph, req.material_part, req.ruido,
        # matrices
        req.agua_superficial, req.agua_subterranea, req.agua_residual,
        req.suelo, req.sedimento, req.aire, req.efluente,
    ]])

    pred = modelo.predict(features)[0]
    monto = float(np.expm1(pred)) if usar_log else float(pred)
    monto = max(monto, 0)

    advertencia = None
    if monto < 100:
        advertencia = "Monto estimado muy bajo, verificar features."
    elif monto > 500000:
        advertencia = "Monto estimado muy alto, verificar features."

    return PredictResponse(
        monto_estimado=round(monto, 2),
        modelo_usado=type(modelo).__name__,
        advertencia=advertencia,
    )
