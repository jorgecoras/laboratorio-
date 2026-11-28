"""
Carga de cotizaciones históricas al módulo Comercial.

Por cada registro del CSV enriquecido con target válido:
1. Busca o crea el cliente
2. Crea la cotización con estado 'enviada' (ya fueron enviadas en su momento)
3. Crea la versión con sus detalles de servicio
4. Crea componentes de costo con el monto real histórico

Detecta automáticamente el tipo de servicio desde las matrices y parámetros.
"""

import os
import re
import uuid
import pandas as pd
import psycopg2
from psycopg2.extras import Json
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:123@localhost:5432/laboratorio_db")
ENRIQUECIDAS = os.path.join(os.path.dirname(__file__), "../data/cotizaciones_enriquecidas.csv")

# Leer previsualizacion para tener nombres de clientes y RUC
PREVISUALIZACION = os.path.join(
    os.path.dirname(__file__),
    "../../importaciones_cotizaciones/previsualizacion_carga.csv"
)


def get_conn():
    return psycopg2.connect(DATABASE_URL)


def obtener_id_admin(cur) -> str:
    cur.execute('SELECT id_admin FROM "seguridad_UsuarioAdmin" LIMIT 1')
    row = cur.fetchone()
    if not row:
        raise RuntimeError("No hay admin. Ejecuta el seed primero.")
    return row[0]


def obtener_tipos_servicio(cur) -> dict:
    cur.execute('SELECT id_tipo_servicio, nombre FROM "comercial_TipoServicio"')
    return {row[1]: row[0] for row in cur.fetchall()}


def obtener_o_crear_tipo_servicio(cur, nombre: str, descripcion: str) -> str:
    cur.execute(
        'SELECT id_tipo_servicio FROM "comercial_TipoServicio" WHERE nombre = %s',
        (nombre,)
    )
    row = cur.fetchone()
    if row:
        return row[0]
    id_tipo = str(uuid.uuid4())
    cur.execute(
        'INSERT INTO "comercial_TipoServicio" (id_tipo_servicio, nombre, descripcion) VALUES (%s, %s, %s)',
        (id_tipo, nombre, descripcion)
    )
    return id_tipo


def obtener_o_crear_servicio(cur, id_tipo: str, codigo: str, nombre: str) -> str:
    cur.execute(
        'SELECT id_servicio FROM "comercial_Servicio" WHERE codigo = %s',
        (codigo,)
    )
    row = cur.fetchone()
    if row:
        return row[0]
    id_servicio = str(uuid.uuid4())
    cur.execute(
        '''INSERT INTO "comercial_Servicio" (id_servicio, id_tipo_servicio, codigo, nombre)
           VALUES (%s, %s, %s, %s)''',
        (id_servicio, id_tipo, codigo, nombre)
    )
    return id_servicio


def detectar_tipo_servicio(row) -> tuple[str, str]:
    """Retorna (nombre_tipo, nombre_servicio) según las matrices y parámetros detectados."""
    if row.get("agua_superficial", 0) or row.get("agua_subterranea", 0) or \
       row.get("agua_residual", 0) or row.get("agua_potable", 0):
        tipo = "Análisis de Agua"
        if row.get("agua_residual", 0):
            servicio = "Análisis Agua Residual"
        elif row.get("agua_subterranea", 0):
            servicio = "Análisis Agua Subterránea"
        elif row.get("agua_potable", 0):
            servicio = "Análisis Agua Potable"
        else:
            servicio = "Análisis Agua Superficial"
    elif row.get("suelo", 0) or row.get("sedimento", 0):
        tipo = "Análisis de Suelo"
        servicio = "Análisis de Suelo" if row.get("suelo", 0) else "Análisis de Sedimentos"
    elif row.get("aire", 0) or row.get("material_part", 0) or row.get("ruido", 0):
        tipo = "Análisis de Aire"
        servicio = "Monitoreo de Calidad de Aire"
    elif row.get("hidrocarburos", 0) or row.get("tph", 0):
        tipo = "Análisis de Suelo"
        servicio = "Análisis de Hidrocarburos"
    else:
        tipo = "Análisis Ambiental"
        servicio = "Análisis Ambiental General"
    return tipo, servicio


def upsert_cliente(cur, nombre: str, ruc: str) -> str | None:
    if not nombre or str(nombre).strip() in ("", "nan"):
        return None
    nombre = str(nombre).strip()[:200]
    ruc_limpio = str(ruc).strip() if ruc and str(ruc).strip() not in ("", "nan") else None

    if ruc_limpio:
        cur.execute('SELECT id_cliente FROM "comercial_Cliente" WHERE ruc = %s', (ruc_limpio,))
        row = cur.fetchone()
        if row:
            return row[0]

    cur.execute('SELECT id_cliente FROM "comercial_Cliente" WHERE razon_social = %s', (nombre,))
    row = cur.fetchone()
    if row:
        return row[0]

    id_cliente = str(uuid.uuid4())
    correo = f"historico_{id_cliente[:8]}@importado.rocap"
    try:
        cur.execute(
            'INSERT INTO "comercial_Cliente" (id_cliente, razon_social, correo, ruc) VALUES (%s, %s, %s, %s)',
            (id_cliente, nombre, correo, ruc_limpio)
        )
        return id_cliente
    except Exception:
        return None


def cargar():
    df_enriquecido = pd.read_csv(ENRIQUECIDAS)
    df_prev = pd.read_csv(PREVISUALIZACION)

    # Merge para tener cliente_candidato y ruc_candidato
    df = df_enriquecido.merge(
        df_prev[["archivo", "cliente_candidato", "ruc_candidato", "codigo_candidato", "fecha_candidata"]],
        on="archivo",
        how="left"
    )

    # Solo registros con target válido y no duplicados
    df = df[df["target"].notna() & (df["target"] > 50)].copy()
    # Preferir versión más alta por código
    df = df.sort_values("num_version", ascending=False)
    df = df.drop_duplicates(subset=["anio_carpeta", "codigo_candidato"], keep="first")

    print(f"Cotizaciones únicas a cargar: {len(df)}")

    conn = get_conn()
    cur = conn.cursor()

    try:
        id_admin = obtener_id_admin(cur)

        # Crear tipos de servicio base si no existen
        tipos_base = {
            "Análisis de Agua":    "Análisis físicoquímico y microbiológico de agua",
            "Análisis de Suelo":   "Análisis de composición y contaminantes del suelo",
            "Análisis de Aire":    "Monitoreo de calidad del aire y emisiones",
            "Análisis Ambiental":  "Servicios de análisis ambiental general",
        }
        ids_tipos = {}
        for nombre, desc in tipos_base.items():
            ids_tipos[nombre] = obtener_o_crear_tipo_servicio(cur, nombre, desc)
        conn.commit()

        cargados = 0
        errores = 0

        for _, row in df.iterrows():
            try:
                anio      = int(row.get("anio_carpeta", 2024))
                archivo   = str(row.get("archivo", ""))
                target    = float(row["target"])
                codigo_raw = str(row.get("codigo_candidato", "")).strip()
                nombre_cliente = str(row.get("cliente_candidato", ""))
                ruc_raw   = str(row.get("ruc_candidato", ""))
                version_num = int(row.get("num_version", 1))
                cantidad_muestras = max(1, int(row.get("num_muestras", 1)))

                # Código de cotización limpio
                codigo_num = re.sub(r"[^0-9]", "", codigo_raw)[:4].zfill(3)
                codigo_cot = f"COT-{codigo_num}-{anio}-RO"

                # Verificar si ya existe
                cur.execute(
                    'SELECT id_cotizacion FROM "comercial_Cotizacion" WHERE codigo = %s',
                    (codigo_cot,)
                )
                if cur.fetchone():
                    cargados += 1
                    continue

                # Cliente
                id_cliente = upsert_cliente(cur, nombre_cliente, ruc_raw)
                if not id_cliente:
                    errores += 1
                    continue

                # Tipo y servicio
                tipo_nombre, servicio_nombre = detectar_tipo_servicio(row)
                id_tipo = ids_tipos.get(tipo_nombre) or obtener_o_crear_tipo_servicio(
                    cur, tipo_nombre, ""
                )
                codigo_srv = f"SRV-{tipo_nombre[:3].upper()}-{anio}"
                id_servicio = obtener_o_crear_servicio(cur, id_tipo, codigo_srv, servicio_nombre)

                # Cotización
                id_cotizacion = str(uuid.uuid4())
                cur.execute(
                    '''INSERT INTO "comercial_Cotizacion"
                       (id_cotizacion, codigo, id_cliente, estado, id_admin_creador)
                       VALUES (%s, %s, %s, %s, %s)''',
                    (id_cotizacion, codigo_cot, id_cliente, "enviada", id_admin)
                )

                # Versión
                id_version = str(uuid.uuid4())
                cur.execute(
                    '''INSERT INTO "comercial_CotizacionVersion"
                       (id_version, id_cotizacion, numero_version, id_admin_editor)
                       VALUES (%s, %s, %s, %s)''',
                    (id_version, id_cotizacion, version_num, id_admin)
                )

                # Detalle
                precio_unit = round(target / max(cantidad_muestras, 1), 2)
                id_detalle = str(uuid.uuid4())
                cur.execute(
                    '''INSERT INTO "comercial_CotizacionDetalle"
                       (id_detalle, id_version, id_servicio, cantidad, precio_unit)
                       VALUES (%s, %s, %s, %s, %s)''',
                    (id_detalle, id_version, id_servicio, cantidad_muestras, precio_unit)
                )

                # Componente de costo con el monto real histórico
                cur.execute(
                    '''INSERT INTO "comercial_ComponenteCostoCotizacion"
                       (id_componente, id_detalle, nombre, tipo, valor)
                       VALUES (%s, %s, %s, %s, %s)''',
                    (
                        str(uuid.uuid4()), id_detalle,
                        f"Monto histórico ({archivo})",
                        "historico",
                        target
                    )
                )

                # Historial de costo del servicio
                cur.execute(
                    '''INSERT INTO "comercial_HistorialCostoServicio"
                       (id_costo, id_servicio, costo, vigente_desde)
                       VALUES (%s, %s, %s, %s)''',
                    (
                        str(uuid.uuid4()), id_servicio,
                        target,
                        f"{anio}-01-01"
                    )
                )

                conn.commit()
                cargados += 1

                if cargados % 10 == 0:
                    print(f"  ✅ {cargados} cotizaciones cargadas...")

            except Exception as e:
                conn.rollback()
                errores += 1
                print(f"  ❌ {archivo}: {e}")

        print(f"\n🎉 Carga completada:")
        print(f"   Cotizaciones cargadas: {cargados}")
        print(f"   Errores:               {errores}")

    finally:
        cur.close()
        conn.close()


if __name__ == "__main__":
    cargar()
