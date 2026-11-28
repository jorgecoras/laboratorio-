"""
Enriquecimiento de la BD con:
1. Texto completo de PDFs (actualiza registros existentes con >500 chars)
2. Carga de registros sin target (para ampliar el corpus de texto)
3. Actualiza ml_EjemploEntrenamiento con features mejoradas
"""

import os
import json
import uuid
import pandas as pd
import psycopg2
from psycopg2.extras import Json
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:123@localhost:5432/laboratorio_db")
ENRIQUECIDAS = os.path.join(os.path.dirname(__file__), "../data/cotizaciones_enriquecidas.csv")
TEXTOS_JSON  = os.path.join(os.path.dirname(__file__), "../data/textos_extraidos.json")
INVENTARIO   = os.path.join(os.path.dirname(__file__), "../../importaciones_cotizaciones/inventario_archivos.csv")

FEATURES_ML = [
    "anio_final", "mes_final", "num_version", "ruc_tipo",
    "num_parametros", "num_matrices", "num_muestras", "num_partidas", "len_texto",
    "ph", "dbo", "dqo", "conductividad", "oxigeno_disuelto",
    "solidos_totales", "coliformes", "arsenico", "plomo", "cadmio",
    "mercurio", "cromo", "zinc", "cobre", "hierro",
    "hidrocarburos", "tph", "material_part", "ruido",
    "agua_superficial", "agua_subterranea", "agua_residual",
    "suelo", "sedimento", "aire", "efluente",
]

ID_FUENTE   = "fuente-historica-rocap-001"
ID_DATASET  = "dataset-cotizaciones-historicas-001"


def get_conn():
    return psycopg2.connect(DATABASE_URL)


def enriquecer():
    # Cargar textos completos
    with open(TEXTOS_JSON, encoding="utf-8") as f:
        textos = json.load(f)

    df = pd.read_csv(ENRIQUECIDAS)
    df_inv = pd.read_csv(INVENTARIO)

    print(f"Total registros en CSV: {len(df)}")
    print(f"Textos disponibles: {len(textos)}")

    conn = get_conn()
    cur = conn.cursor()

    # ── 1. Actualizar texto completo en registros existentes ──────────────────
    print("\n[1] Actualizando texto completo en registros existentes...")
    actualizados = 0

    for _, row in df.iterrows():
        anio    = int(row.get("anio_carpeta", 2024))
        archivo = str(row.get("archivo", ""))
        clave   = f"{anio}/{archivo}"
        texto_completo = textos.get(clave, "")

        if not texto_completo or len(texto_completo) <= 500:
            continue

        # Buscar el registro en BD por archivo
        cur.execute("""
            SELECT id_registro_captura, datos_raw
            FROM "datos_RegistroRecopilado"
            WHERE datos_raw->>'archivo' = %s AND datos_raw->>'anio' = %s
        """, (archivo, str(anio)))
        registro = cur.fetchone()

        if registro:
            id_reg, datos_raw = registro
            # Actualizar con texto completo
            datos_raw["texto_completo"] = texto_completo
            datos_raw["len_texto_real"] = len(texto_completo)
            cur.execute("""
                UPDATE "datos_RegistroRecopilado"
                SET datos_raw = %s
                WHERE id_registro_captura = %s
            """, (Json(datos_raw), id_reg))
            actualizados += 1

    conn.commit()
    print(f"   Registros actualizados con texto completo: {actualizados}")

    # ── 2. Cargar registros SIN target (solo texto, para corpus) ──────────────
    print("\n[2] Cargando registros sin target para ampliar corpus...")

    # Registros que no tienen target válido
    df_sin_target = df[df["target"].isna() | (df["target"] <= 50)].copy()
    print(f"   Registros sin target válido: {len(df_sin_target)}")

    # Buscar lote existente
    cur.execute('SELECT id_lote_captura FROM "datos_LoteRecopilacion" WHERE id_fuente = %s LIMIT 1', (ID_FUENTE,))
    lote_row = cur.fetchone()
    id_lote = lote_row[0] if lote_row else None

    if not id_lote:
        print("   No hay lote existente, creando uno...")
        cur.execute('SELECT id_admin FROM "seguridad_UsuarioAdmin" LIMIT 1')
        admin_row = cur.fetchone()
        if not admin_row:
            print("   No hay admin, saltando.")
            conn.close()
            return
        id_admin = admin_row[0]
        id_lote = str(uuid.uuid4())
        cur.execute("""
            INSERT INTO "datos_LoteRecopilacion" (id_lote_captura, id_fuente, estado, id_admin)
            VALUES (%s, %s, %s, %s)
        """, (id_lote, ID_FUENTE, "completado", id_admin))
        conn.commit()

    cargados_sin_target = 0
    for _, row in df_sin_target.iterrows():
        anio    = int(row.get("anio_carpeta", 2024))
        archivo = str(row.get("archivo", ""))
        clave   = f"{anio}/{archivo}"
        texto_completo = textos.get(clave, "")

        # Verificar si ya existe
        cur.execute("""
            SELECT id_registro_captura FROM "datos_RegistroRecopilado"
            WHERE datos_raw->>'archivo' = %s AND datos_raw->>'anio' = %s
        """, (archivo, str(anio)))
        if cur.fetchone():
            continue

        features = {col: int(row[col]) if col in row and not pd.isna(row[col]) else 0 for col in FEATURES_ML}
        datos_raw = {
            "archivo":          archivo,
            "anio":             anio,
            "target":           None,
            "sin_monto":        True,
            "texto_completo":   texto_completo,
            "len_texto_real":   len(texto_completo),
            **features
        }

        cur.execute("""
            INSERT INTO "datos_RegistroRecopilado"
            (id_registro_captura, id_lote_captura, datos_raw, procesado)
            VALUES (%s, %s, %s, %s)
        """, (str(uuid.uuid4()), id_lote, Json(datos_raw), False))

        cargados_sin_target += 1

    conn.commit()
    print(f"   Registros sin target cargados: {cargados_sin_target}")

    # ── 3. Actualizar ml_EjemploEntrenamiento con len_texto corregido ─────────
    print("\n[3] Actualizando features en ml_EjemploEntrenamiento...")
    cur.execute('SELECT id_ejemplo, features FROM "ml_EjemploEntrenamiento"')
    ejemplos = cur.fetchall()
    actualizados_ml = 0

    for id_ejemplo, features in ejemplos:
        archivo = features.get("archivo", "")
        anio    = features.get("anio_final", 2024)
        clave   = f"{anio}/{archivo}" if archivo else ""
        texto   = textos.get(clave, "")

        if texto and features.get("len_texto", 0) != len(texto):
            features["len_texto"] = len(texto)
            cur.execute("""
                UPDATE "ml_EjemploEntrenamiento"
                SET features = %s WHERE id_ejemplo = %s
            """, (Json(features), id_ejemplo))
            actualizados_ml += 1

    conn.commit()
    print(f"   Ejemplos ML actualizados: {actualizados_ml}")

    # ── Resumen final ─────────────────────────────────────────────────────────
    cur.execute('SELECT COUNT(*) FROM "datos_RegistroRecopilado"')
    total_registros = cur.fetchone()[0]
    cur.execute('SELECT COUNT(*) FROM "ml_EjemploEntrenamiento"')
    total_ejemplos = cur.fetchone()[0]

    print(f"\n✅ Enriquecimiento completado:")
    print(f"   Total registros en BD:   {total_registros}")
    print(f"   Total ejemplos ML en BD: {total_ejemplos}")

    cur.close()
    conn.close()


if __name__ == "__main__":
    enriquecer()
