"""
Entrenamiento del modelo de predicción de montos de cotización ROCAP.
Separación temporal: 2023-2025 train / 2026 test
"""

import pandas as pd
import numpy as np
import joblib
import os
import json
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

try:
    from xgboost import XGBRegressor
    XGBOOST_DISPONIBLE = True
except ImportError:
    XGBOOST_DISPONIBLE = False

DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/cotizaciones_enriquecidas.csv")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.joblib")
METRICS_PATH = os.path.join(os.path.dirname(__file__), "metrics.json")

FEATURES = [
    "anio_final",
    "mes_final",
    "num_version",
    "ruc_tipo",
    "num_parametros",
    "num_matrices",
    "num_muestras",
    "num_partidas",
    "len_texto",
    # Parámetros individuales más relevantes
    "ph", "dbo", "dqo", "conductividad", "oxigeno_disuelto",
    "solidos_totales", "coliformes", "arsenico", "plomo", "cadmio",
    "mercurio", "cromo", "zinc", "cobre", "hierro",
    "hidrocarburos", "tph",
    "material_part", "ruido",
    # Matrices
    "agua_superficial", "agua_subterranea", "agua_residual",
    "suelo", "sedimento", "aire", "efluente",
]
TARGET = "target"


def cargar_datos() -> tuple[pd.DataFrame, pd.DataFrame]:
    df = pd.read_csv(DATA_PATH)
    print(f"Total registros: {len(df)}")

    # Filtrar solo registros con target válido
    df = df[df[TARGET].notna() & (df[TARGET] > 50)].copy()
    print(f"Con target válido: {len(df)}")

    # Rellenar NaN en features numéricas con mediana
    for col in FEATURES:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")
            df[col] = df[col].fillna(df[col].median())
        else:
            df[col] = 0  # columna no existe, poner 0

    train = df[df["anio_carpeta"] <= 2025].copy()
    test  = df[df["anio_carpeta"] == 2026].copy()

    print(f"Train (2023-2025): {len(train)} registros")
    print(f"Test  (2026):      {len(test)} registros")

    return train, test


def evaluar(nombre: str, modelo, X_train, y_train, X_test, y_test) -> dict:
    modelo.fit(X_train, y_train)
    y_pred = modelo.predict(X_test)

    mae  = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2   = r2_score(y_test, y_pred)

    print(f"\n{nombre}:")
    print(f"  MAE:  {mae:.2f}")
    print(f"  RMSE: {rmse:.2f}")
    print(f"  R²:   {r2:.4f}")

    return {"nombre": nombre, "mae": mae, "rmse": rmse, "r2": r2, "modelo": modelo}


def linea_base(y_train, y_test) -> dict:
    """Línea base: predecir siempre la mediana del set de entrenamiento."""
    mediana = np.median(y_train)
    y_pred = np.full(len(y_test), mediana)

    mae  = mean_absolute_error(y_test, y_pred)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    r2   = r2_score(y_test, y_pred)

    print(f"\nLínea base (mediana={mediana:.2f}):")
    print(f"  MAE:  {mae:.2f}")
    print(f"  RMSE: {rmse:.2f}")
    print(f"  R²:   {r2:.4f}")

    return {"nombre": "linea_base_mediana", "mae": mae, "rmse": rmse, "r2": r2, "mediana": mediana}


def entrenar():
    train, test = cargar_datos()

    X_train = train[FEATURES]
    y_train = train[TARGET]
    X_test  = test[FEATURES]
    y_test  = test[TARGET]

    # Transformación log para reducir impacto de outliers
    y_train_log = np.log1p(y_train)
    y_test_log  = np.log1p(y_test)

    resultados = []

    # Línea base (en escala original)
    lb = linea_base(y_train.values, y_test.values)
    resultados.append(lb)

    # Función de evaluación en escala log → reconvertir a original
    def evaluar_log(nombre, modelo):
        modelo.fit(X_train, y_train_log)
        y_pred_log = modelo.predict(X_test)
        y_pred = np.expm1(y_pred_log)  # revertir log
        y_pred = np.maximum(y_pred, 0)

        mae  = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        r2   = r2_score(y_test, y_pred)

        print(f"\n{nombre} (escala log→original):")
        print(f"  MAE:  {mae:.2f}")
        print(f"  RMSE: {rmse:.2f}")
        print(f"  R²:   {r2:.4f}")

        return {"nombre": nombre, "mae": mae, "rmse": rmse, "r2": r2, "modelo": modelo}

    rf  = evaluar_log("RandomForest",     RandomForestRegressor(n_estimators=300, random_state=42, n_jobs=-1))
    gb  = evaluar_log("GradientBoosting", GradientBoostingRegressor(n_estimators=300, random_state=42))
    xgb = evaluar_log("XGBoost",          XGBRegressor(n_estimators=300, random_state=42, verbosity=0)) if XGBOOST_DISPONIBLE else None

    candidatos = [rf, gb] + ([xgb] if xgb else [])
    resultados += [{k: v for k, v in c.items() if k != "modelo"} for c in candidatos]

    mejor = min(candidatos, key=lambda x: x["mae"])
    print(f"\n✅ Mejor modelo: {mejor['nombre']} (MAE={mejor['mae']:.2f})")

    # Re-entrenar con todos los datos en escala log
    todos_X = pd.concat([X_train, X_test])
    todos_y = np.log1p(pd.concat([y_train, y_test]))
    mejor["modelo"].fit(todos_X, todos_y)

    # Guardar modelo
    joblib.dump({"modelo": mejor["modelo"], "usar_log": True, "features": FEATURES}, MODEL_PATH)
    print(f"Modelo guardado en: {MODEL_PATH}")

    # Guardar métricas
    metricas_guardadas = {
        "modelo_seleccionado": mejor["nombre"],
        "features": FEATURES,
        "resultados": resultados,
        "train_size": len(train),
        "test_size": len(test),
        "transformacion": "log1p",
    }
    with open(METRICS_PATH, "w") as f:
        json.dump(metricas_guardadas, f, indent=2)
    print(f"Métricas guardadas en: {METRICS_PATH}")

    return metricas_guardadas


if __name__ == "__main__":
    entrenar()
