"""
Limpieza y normalización del CSV histórico de cotizaciones ROCAP.
Input:  ../importaciones_cotizaciones/previsualizacion_carga.csv
Output: ../ml-service/data/cotizaciones_limpias.csv
"""

import pandas as pd
import numpy as np
import re
import os

RAW_CSV = os.path.join(os.path.dirname(__file__), "../../importaciones_cotizaciones/previsualizacion_carga.csv")
OUT_CSV = os.path.join(os.path.dirname(__file__), "../data/cotizaciones_limpias.csv")


def limpiar_total(valor: str) -> float | None:
    """Convierte el total extraído del PDF a float. Retorna None si es inválido."""
    if pd.isna(valor) or str(valor).strip() == "":
        return None
    # Quitar comas de miles y espacios
    s = str(valor).replace(",", "").replace(" ", "").strip()
    try:
        v = float(s)
        # Totales menores a 50 PEN casi siempre son errores de extracción
        if v < 50:
            return None
        return v
    except ValueError:
        return None


def limpiar_fecha(fecha_str: str) -> tuple[int | None, int | None]:
    """Extrae (año, mes) de la fecha candidata. Retorna (None, None) si no se puede."""
    if pd.isna(fecha_str) or str(fecha_str).strip() == "":
        return None, None
    s = str(fecha_str).strip()

    # Formato DD/MM/YYYY
    m = re.search(r"(\d{1,2})[/-](\d{1,2})[/-](\d{4})", s)
    if m:
        return int(m.group(3)), int(m.group(2))

    # Formato "DD DE MES DEL YYYY"
    meses = {
        "enero": 1, "febrero": 2, "marzo": 3, "abril": 4,
        "mayo": 5, "junio": 6, "julio": 7, "agosto": 8,
        "setiembre": 9, "septiembre": 9, "octubre": 10,
        "noviembre": 11, "diciembre": 12
    }
    s_lower = s.lower()
    for nombre, num in meses.items():
        if nombre in s_lower:
            anio_m = re.search(r"(\d{4})", s)
            if anio_m:
                return int(anio_m.group(1)), num

    return None, None


def es_version(version_str: str) -> int:
    """Retorna el número de versión (1 si es original, 2+ si es revisión)."""
    if pd.isna(version_str) or str(version_str).strip() == "":
        return 1
    s = str(version_str).strip().upper()
    m = re.search(r"(\d+)", s)
    return int(m.group(1)) if m else 2


def codificar_ruc(ruc: str) -> int:
    """
    Clasifica el RUC:
    - 0: no detectado
    - 1: persona natural (empieza con 10)
    - 2: empresa (empieza con 20)
    """
    if pd.isna(ruc) or str(ruc).strip() == "":
        return 0
    s = str(ruc).strip()
    if s.startswith("10"):
        return 1
    if s.startswith("20"):
        return 2
    return 0


def codificar_moneda(moneda: str) -> int:
    """0: no detectada, 1: PEN, 2: USD"""
    if pd.isna(moneda) or str(moneda).strip() == "":
        return 0
    s = str(moneda).strip().upper()
    if s == "PEN":
        return 1
    if s in ("USD", "US$", "$"):
        return 2
    return 0


def preprocesar() -> pd.DataFrame:
    df = pd.read_csv(RAW_CSV)

    print(f"Registros originales: {len(df)}")

    # 1. Limpiar total
    df["total_limpio"] = df["total_candidato"].apply(limpiar_total)

    # 2. Extraer año y mes
    df["anio_fecha"], df["mes_fecha"] = zip(*df["fecha_candidata"].apply(limpiar_fecha))

    # Si no hay fecha en el texto, usar el año de la carpeta
    df["anio_final"] = df.apply(
        lambda r: r["anio_fecha"] if r["anio_fecha"] is not None else r["anio_carpeta"],
        axis=1
    )
    df["mes_final"] = df["mes_fecha"].fillna(6).astype(int)  # Si no hay mes, asumir mitad de año

    # 3. Número de versión
    df["num_version"] = df["version_candidata"].apply(es_version)

    # 4. RUC tipo
    df["ruc_tipo"] = df["ruc_candidato"].apply(codificar_ruc)

    # 5. Moneda
    df["moneda_cod"] = df["moneda_candidata"].apply(codificar_moneda)

    # 6. Páginas y caracteres (numéricos)
    df["paginas"] = pd.to_numeric(df["paginas"], errors="coerce").fillna(3).astype(int)
    df["caracteres"] = pd.to_numeric(df["caracteres_extraidos"], errors="coerce").fillna(0).astype(int)

    # 7. Eliminar duplicados por hash (quedar con el más reciente)
    df = df.sort_values("anio_carpeta", ascending=False)
    df = df.drop_duplicates(subset="huella_sha256", keep="first")

    print(f"Después de deduplicar: {len(df)}")

    # 8. Filtrar solo registros con total válido
    df_limpio = df[df["total_limpio"].notna()].copy()

    print(f"Con total válido: {len(df_limpio)}")

    # 9. Seleccionar features finales
    features = [
        "anio_final",
        "mes_final",
        "num_version",
        "ruc_tipo",
        "moneda_cod",
        "paginas",
        "caracteres",
        "total_limpio",
        "archivo",
        "anio_carpeta",
        "cliente_candidato",
        "codigo_candidato",
    ]

    df_final = df_limpio[features].rename(columns={"total_limpio": "target"})

    # Guardar
    os.makedirs(os.path.dirname(OUT_CSV), exist_ok=True)
    df_final.to_csv(OUT_CSV, index=False)
    print(f"CSV limpio guardado en: {OUT_CSV}")
    print(f"\nEstadísticas del target:")
    print(df_final["target"].describe())

    return df_final


if __name__ == "__main__":
    preprocesar()
