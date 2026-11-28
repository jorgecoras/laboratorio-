"""
Carga de cotizaciones históricas a PostgreSQL.

Flujo:
1. Lee cotizaciones_enriquecidas.csv
2. Por cada registro elegible (con target válido):
   - Crea o busca comercial_Cliente por RUC/nombre
   - Crea datos_FuenteRecopilacion si no existe
   - Crea datos_LoteRecopilacion
   - Crea datos_DocumentoCotizacionHistorica
   - Crea datos_RegistroRecopilado con datos_raw del JSON de extracción
   - Crea ml_EjemploEntrenamiento con features y target
3. Reporta cuántos se cargaron y cuántos fallaron
"""

import os
import json
import uuid
import re
import pandas as pd
import psycopg2
from psycopg2.extras import Json
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

# ─── Conexión ─────────────────────────────────────────────────────────────────
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:123@localhost:5432/laboratorio_db")

ENRIQUECIDAS = os.path.join(os.path.dirname(__file__), "../data/cotizaciones_enriquecidas.csv")
TEXTOS_JSON  = os.path.join(os.path.dirname(__file__), "../data/textos_extraidos.json")

# IDs fijos para esta carga
ID_FUENTE       = "fuente-historica-rocap-001"
ID_ADMIN        = "seed-persona-admin-001"  # lo buscamos en DB
ID_DATASET_ML   = "dataset-cotizaciones-historicas-001"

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


def get_conn():
    return psycopg2.connect(DATABASE_URL)


def obtener_id_admin(cur) -> str:
    cur.execute('SELECT id_admin FROM "seguridad_UsuarioAdmin" LIMIT 1')
    row = cur.fetchone()
    if not row:
        raise RuntimeError("No hay admin en la BD. Ejecuta el seed primero.")
    return row[0]


def upsert_fuente(cur, id_admin: str) -> str:
    cur.execute(
        'SELECT id_fuente FROM "datos_FuenteRecopilacion" WHERE id_fuente = %s',
        (ID_FUENTE,)
    )
    if not cur.fetchone():
        cur.execute(
            '''INSERT INTO "datos_FuenteRecopilacion"
               (id_fuente, nombre, tipo, descripcion)
               VALUES (%s, %s, %s, %s)''',
            (
                ID_FUENTE,
                "Cotizaciones Históricas ROCAP",
                "archivo_pdf_docx",
                "Carga inicial de cotizaciones 2023-2026 desde archivos PDF/DOCX"
            )
        )
    return ID_FUENTE


def upsert_dataset_ml(cur) -> str:
    cur.execute(
        'SELECT id_dataset FROM "ml_Dataset" WHERE id_dataset = %s',
        (ID_DATASET_ML,)
    )
    if not cur.fetchone():
        cur.execute(
            '''INSERT INTO "ml_Dataset" (id_dataset, codigo, nombre, descripcion)
               VALUES (%s, %s, %s, %s)''',
            (
                ID_DATASET_ML,
                "DS-COTIZACIONES-HISTORICAS-001",
                "Dataset Cotizaciones Históricas ROCAP",
                "Extraído de PDFs/DOCXs 2023-2026. Features: parámetros analíticos, matrices, muestras."
            )
        )
    return ID_DATASET_ML


def upsert_cliente(cur, nombre: str, ruc: str) -> str | None:
    """Busca o crea un cliente. Retorna id_cliente o None si no hay datos."""
    if not nombre or str(nombre).strip() in ("", "nan"):
        return None

    nombre = str(nombre).strip()[:200]
    ruc_limpio = str(ruc).strip() if ruc and str(ruc).strip() not in ("", "nan") else None

    # Buscar por RUC primero
    if ruc_limpio:
        cur.execute('SELECT id_cliente FROM "comercial_Cliente" WHERE ruc = %s', (ruc_limpio,))
        row = cur.fetchone()
        if row:
            return row[0]

    # Buscar por nombre
    cur.execute('SELECT id_cliente FROM "comercial_Cliente" WHERE razon_social = %s', (nombre,))
    row = cur.fetchone()
    if row:
        return row[0]

    # Crear nuevo
    id_cliente = str(uuid.uuid4())
    correo = f"historico_{id_cliente[:8]}@importado.rocap"
    try:
        cur.execute(
            '''INSERT INTO "comercial_Cliente"
               (id_cliente, razon_social, correo, ruc)
               VALUES (%s, %s, %s, %s)''',
            (id_cliente, nombre, correo, ruc_limpio)
        )
        return id_cliente
    except Exception:
        return None


def cargar():
    df = pd.read_csv(ENRIQUECIDAS)

    # Solo registros con target válido
    df = df[df["target"].notna() & (df["target"] > 50)].copy()
    print(f"Registros elegibles: {len(df)}")

    # Cargar textos extraídos
    textos = {}
    if os.path.exists(TEXTOS_JSON):
        with open(TEXTOS_JSON, encoding="utf-8") as f:
            textos = json.load(f)

    conn = get_conn()
    cur = conn.cursor()

    try:
        id_admin  = obtener_id_admin(cur)
        id_fuente = upsert_fuente(cur, id_admin)
        id_dataset = upsert_dataset_ml(cur)
        conn.commit()

        # Crear un lote de recopilación para esta carga
        id_lote = str(uuid.uuid4())
        cur.execute(
            '''INSERT INTO "datos_LoteRecopilacion"
               (id_lote_captura, id_fuente, estado, id_admin)
               VALUES (%s, %s, %s, %s)''',
            (id_lote, id_fuente, "completado", id_admin)
        )
        conn.commit()
        print(f"Lote creado: {id_lote}")

        cargados = 0
        errores  = 0

        for _, row in df.iterrows():
            try:
                anio     = int(row.get("anio_carpeta", 2024))
                archivo  = str(row.get("archivo", ""))
                target   = float(row["target"])
                nombre_cliente = str(row.get("cliente_candidato", "")) if "cliente_candidato" in row else ""
                ruc_raw  = str(row.get("ruc_candidato", "")) if "ruc_candidato" in row else ""

                # 1. Cliente
                id_cliente = upsert_cliente(cur, nombre_cliente, ruc_raw)

                # 2. Documento histórico
                id_documento = str(uuid.uuid4())
                cur.execute(
                    '''INSERT INTO "datos_DocumentoCotizacionHistorica"
                       (id_documento, id_cliente, descripcion, url_archivo)
                       VALUES (%s, %s, %s, %s)''',
                    (
                        id_documento,
                        id_cliente,
                        f"Cotización histórica: {archivo} ({anio})",
                        f"importaciones_cotizaciones/{anio}/{archivo}"
                    )
                )

                # 3. Registro recopilado con datos raw
                texto_key = f"{anio}/{archivo}"
                datos_raw = {
                    "archivo":  archivo,
                    "anio":     anio,
                    "target":   target,
                    "texto_muestra": textos.get(texto_key, "")[:500],
                    **{col: (int(row[col]) if col in row and not pd.isna(row[col]) else 0)
                       for col in FEATURES_ML}
                }

                id_registro = str(uuid.uuid4())
                cur.execute(
                    '''INSERT INTO "datos_RegistroRecopilado"
                       (id_registro_captura, id_lote_captura, id_origen, datos_raw, procesado)
                       VALUES (%s, %s, %s, %s, %s)''',
                    (id_registro, id_lote, id_documento, Json(datos_raw), True)
                )

                # 4. Ejemplo de entrenamiento ML
                features_ml = {}
                for col in FEATURES_ML:
                    val = row.get(col, 0)
                    features_ml[col] = int(val) if not pd.isna(val) else 0

                id_ejemplo = str(uuid.uuid4())
                cur.execute(
                    '''INSERT INTO "ml_EjemploEntrenamiento"
                       (id_ejemplo, id_dataset, features, target)
                       VALUES (%s, %s, %s, %s)''',
                    (id_ejemplo, id_dataset, Json(features_ml), target)
                )

                conn.commit()
                cargados += 1

                if cargados % 10 == 0:
                    print(f"  ✅ {cargados} registros cargados...")

            except Exception as e:
                conn.rollback()
                errores += 1
                print(f"  ❌ Error en {archivo}: {e}")

        print(f"\n🎉 Carga completada:")
        print(f"   Cargados:  {cargados}")
        print(f"   Errores:   {errores}")
        print(f"   Lote ID:   {id_lote}")

    finally:
        cur.close()
        conn.close()


if __name__ == "__main__":
    cargar()
