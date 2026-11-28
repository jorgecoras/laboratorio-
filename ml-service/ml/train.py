"""
Entrenamiento del estimador de montos de cotización ROCAP.

Estrategia: GradientBoosting con pérdida MAE (predice mediana condicional),
encogido hacia la mediana global y recortado al rango razonable. Con ~130
cotizaciones el monto es casi impredecible (pocos casos extremos dominan),
así que el modelo solo se desvía de la mediana cuando las features lo
justifican. Validación rolling-origin por año (2024-2026).
"""

import pandas as pd
import numpy as np
import joblib
import os
import json
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/cotizaciones_enriquecidas.csv")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.joblib")
METRICS_PATH = os.path.join(os.path.dirname(__file__), "metrics.json")

FEATURES = [
    "num_partidas",
    "num_muestras",
    "num_matrices",
    "ruc_tipo",
    "len_texto",
    "num_parametros",
]
TARGET = "target"

SHRINK = 0.85
CLIP_LOW = 100.0
CLIP_HIGH_QUANTILE = 0.95
MIN_TARGET = 50


def cargar_datos() -> pd.DataFrame:
    df = pd.read_csv(DATA_PATH)
    df = df[df[TARGET].notna() & (df[TARGET] > MIN_TARGET)].copy()
    for col in FEATURES:
        df[col] = pd.to_numeric(df[col], errors="coerce")
        df[col] = df[col].fillna(df[col].median())
    df[TARGET] = pd.to_numeric(df[TARGET], errors="coerce")
    return df.dropna(subset=[TARGET])


def crear_modelo() -> GradientBoostingRegressor:
    return GradientBoostingRegressor(
        loss="absolute_error",
        n_estimators=400,
        learning_rate=0.05,
        max_depth=2,
        min_samples_leaf=3,
        random_state=42,
    )


def estimar(train: pd.DataFrame, test: pd.DataFrame) -> np.ndarray:
    mediana = float(np.median(train[TARGET]))
    techo = float(np.quantile(train[TARGET], CLIP_HIGH_QUANTILE))
    modelo = crear_modelo().fit(train[FEATURES], train[TARGET])
    pred = modelo.predict(test[FEATURES])
    pred = SHRINK * pred + (1 - SHRINK) * mediana
    return np.clip(pred, CLIP_LOW, max(techo, CLIP_LOW))


def metricas(y: np.ndarray, pred: np.ndarray) -> dict:
    err = np.abs(pred - y)
    rel = err / np.maximum(y, 1)
    return {
        "mae": float(mean_absolute_error(y, pred)),
        "rmse": float(np.sqrt(mean_squared_error(y, pred))),
        "r2": float(r2_score(y, pred)),
        "mdape": float(np.median(rel) * 100),
        "hit30": float((rel <= 0.30).mean() * 100),
    }


def validacion_rolling(df: pd.DataFrame) -> tuple[list, dict]:
    folds, y_true, y_base, y_modelo = [], [], [], []
    for anio in sorted(df["anio_carpeta"].unique())[1:]:
        train = df[df["anio_carpeta"] < anio]
        test = df[df["anio_carpeta"] == anio]
        y = test[TARGET].values
        base = np.full(len(test), np.median(train[TARGET]))
        pred = estimar(train, test)
        y_true.append(y); y_base.append(base); y_modelo.append(pred)
        m_base, m_modelo = metricas(y, base), metricas(y, pred)
        folds.append({
            "anio": int(anio),
            "train_size": int(len(train)),
            "test_size": int(len(test)),
            "mae_linea_base": round(m_base["mae"], 2),
            "mae_modelo": round(m_modelo["mae"], 2),
            "hit30_linea_base": round(m_base["hit30"], 1),
            "hit30_modelo": round(m_modelo["hit30"], 1),
        })
        print(f"{anio}: mediana MAE={m_base['mae']:.0f} | modelo MAE={m_modelo['mae']:.0f} | hit30 {m_base['hit30']:.0f}% -> {m_modelo['hit30']:.0f}%")

    y = np.concatenate(y_true); base = np.concatenate(y_base); pred = np.concatenate(y_modelo)
    m_base, m_modelo = metricas(y, base), metricas(y, pred)
    resumen = {
        "mae_linea_base": round(m_base["mae"], 2),
        "mae_modelo": round(m_modelo["mae"], 2),
        "rmse_modelo": round(m_modelo["rmse"], 2),
        "r2_modelo": round(m_modelo["r2"], 4),
        "mdape_linea_base": round(m_base["mdape"], 1),
        "mdape_modelo": round(m_modelo["mdape"], 1),
        "hit30_linea_base": round(m_base["hit30"], 1),
        "hit30_modelo": round(m_modelo["hit30"], 1),
    }
    return folds, resumen


def entrenar() -> dict:
    df = cargar_datos()
    if len(df) < 20:
        raise ValueError("Datos insuficientes para entrenar.")

    folds, resumen = validacion_rolling(df)
    print(f"\nPooled: mediana MAE={resumen['mae_linea_base']:.0f} | modelo MAE={resumen['mae_modelo']:.0f} | hit30 {resumen['hit30_linea_base']:.0f}% -> {resumen['hit30_modelo']:.0f}%")

    mediana = float(np.median(df[TARGET]))
    techo = float(np.quantile(df[TARGET], CLIP_HIGH_QUANTILE))
    modelo = crear_modelo().fit(df[FEATURES], df[TARGET])
    joblib.dump({
        "modelo": modelo,
        "usar_log": False,
        "features": FEATURES,
        "shrink": SHRINK,
        "mediana": mediana,
        "clip_low": CLIP_LOW,
        "clip_high": techo,
        "version": 2,
    }, MODEL_PATH)

    metricas_guardadas = {
        "modelo_seleccionado": f"GradientBoosting_MAE_shrink{SHRINK}",
        "features": FEATURES,
        "transformacion": "ninguna",
        "shrink": SHRINK,
        "mediana": round(mediana, 2),
        "clip_low": CLIP_LOW,
        "clip_high": round(techo, 2),
        "train_size": int(len(df)),
        "validacion_rolling": folds,
        "resumen_validacion": resumen,
        "resultados": [
            {"nombre": "linea_base_mediana", "mae": resumen["mae_linea_base"], "rmse": None, "r2": None},
            {"nombre": "GradientBoosting_MAE_shrink", "mae": resumen["mae_modelo"], "rmse": resumen["rmse_modelo"], "r2": resumen["r2_modelo"]},
        ],
    }
    with open(METRICS_PATH, "w") as f:
        json.dump(metricas_guardadas, f, indent=2, ensure_ascii=False)
    print(f"Modelo: {MODEL_PATH}\nMetricas: {METRICS_PATH}")
    return metricas_guardadas


if __name__ == "__main__":
    entrenar()