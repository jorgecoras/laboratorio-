"""
Extracción profunda de features desde PDFs y DOCXs de cotizaciones ROCAP.

Detecta:
- Parámetros analíticos (pH, DBO, DQO, metales, etc.)
- Número de puntos/muestras de muestreo
- Tipos de matriz ambiental (agua, suelo, aire, sedimento, etc.)
- Número de servicios/partidas
- Monto total antes del IGV
- Fecha
- Cliente y RUC

Output: data/cotizaciones_enriquecidas.csv
"""

import os
import re
import json
import pandas as pd
import pdfplumber
from docx import Document

BASE_DIR   = os.path.join(os.path.dirname(__file__), "../../importaciones_cotizaciones")
OUT_CSV    = os.path.join(os.path.dirname(__file__), "../data/cotizaciones_enriquecidas.csv")
OUT_TEXTOS = os.path.join(os.path.dirname(__file__), "../data/textos_extraidos.json")

# ─── Patrones de parámetros analíticos ───────────────────────────────────────
PARAMETROS = {
    # Físicoquímicos agua
    "ph":               r"\bph\b",
    "dbo":              r"\bdbo[_\s-]?5?\b",
    "dqo":              r"\bdqo\b",
    "turbidez":         r"\bturbidez\b",
    "conductividad":    r"\bconductividad\b",
    "temperatura":      r"\btemperatura\b",
    "oxigeno_disuelto": r"\box[íi]geno\s+disuelto\b",
    "solidos_totales":  r"\bs[oó]lidos\s+(totales|suspendidos|disueltos)\b",
    "nitrogeno":        r"\bnitr[oó]geno\b",
    "fosforo":          r"\bf[oó]sforo\b",
    "sulfatos":         r"\bsulfatos?\b",
    "cloruros":         r"\bcloruros?\b",
    "coliformes":       r"\bcoliformes?\b",
    "aceites_grasas":   r"\baceites?\s*y\s*grasas\b",
    "arsenico":         r"\bars[eé]nico\b",
    "cadmio":           r"\bcadmio\b",
    "plomo":            r"\bplomo\b",
    "mercurio":         r"\bmercurio\b",
    "cromo":            r"\bcromo\b",
    "zinc":             r"\bzinc\b",
    "cobre":            r"\bcobre\b",
    "hierro":           r"\bhierro\b",
    "manganeso":        r"\bmanganeso\b",
    "niquel":           r"\bn[íi]quel\b",
    # Suelos
    "metales_totales":  r"\bmetales?\s+totales?\b",
    "hidrocarburos":    r"\bhidrocarburos?\b",
    "tph":              r"\btph\b",
    "benceno":          r"\bbenceno\b",
    "tolueno":          r"\btolueno\b",
    # Aire
    "material_part":    r"\bmaterial\s+particulado\b|pm[_\s]?10|pm[_\s]?2\.5",
    "so2":              r"\bso[_\s]?2\b",
    "no2":              r"\bno[_\s]?2\b",
    "co":               r"\bmon[oó]xido\s+de\s+carbono\b|\bco\b",
    "ruido":            r"\bruido\b|\bnivel\s+sonoro\b",
}

# ─── Matrices ambientales ─────────────────────────────────────────────────────
MATRICES = {
    "agua_superficial":   r"\bagua\s+superficial\b",
    "agua_subterranea":   r"\bagua\s+subterr[aá]nea\b",
    "agua_residual":      r"\bagua\s+residual\b",
    "agua_potable":       r"\bagua\s+potable\b",
    "agua_mar":           r"\bagua\s+de\s+mar\b",
    "suelo":              r"\bsuelo\b",
    "sedimento":          r"\bsedimento\b",
    "aire":               r"\baire\b|\bcalidad\s+de\s+aire\b",
    "efluente":           r"\befluente\b",
    "lodo":               r"\blodo\b",
    "biota":              r"\bbiota\b|\bpeces?\b|\bvegetaci[oó]n\b",
}

# ─── Patrones numéricos ───────────────────────────────────────────────────────
RE_TOTAL    = re.compile(r"(?:total|subtotal|importe)[^\d]{0,30}([\d,]+\.?\d*)", re.IGNORECASE)
RE_MUESTRAS = re.compile(r"(\d+)\s*(?:puntos?|muestras?|estaciones?|calicatas?|sondajes?)", re.IGNORECASE)
RE_FECHA    = re.compile(r"(\d{1,2})[/-](\d{1,2})[/-](\d{4})|(\d{1,2})\s+de\s+(\w+)\s+del?\s+(\d{4})", re.IGNORECASE)
RE_RUC      = re.compile(r"\b(10|20)\d{9}\b")
RE_PRECIO_FILA = re.compile(r"([\d,]+\.?\d{2})\s*$")  # precio al final de línea


def extraer_texto_pdf(ruta: str) -> str:
    texto = ""
    try:
        with pdfplumber.open(ruta) as pdf:
            for page in pdf.pages:
                t = page.extract_text()
                if t:
                    texto += t + "\n"
    except Exception as e:
        texto = f"[ERROR PDF: {e}]"
    return texto


def extraer_texto_docx(ruta: str) -> str:
    texto = ""
    try:
        doc = Document(ruta)
        for para in doc.paragraphs:
            texto += para.text + "\n"
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    texto += cell.text + " "
                texto += "\n"
    except Exception as e:
        texto = f"[ERROR DOCX: {e}]"
    return texto


def detectar_parametros(texto: str) -> dict:
    t = texto.lower()
    return {param: 1 if re.search(patron, t) else 0
            for param, patron in PARAMETROS.items()}


def detectar_matrices(texto: str) -> dict:
    t = texto.lower()
    return {matriz: 1 if re.search(patron, t) else 0
            for matriz, patron in MATRICES.items()}


def extraer_num_muestras(texto: str) -> int:
    matches = RE_MUESTRAS.findall(texto)
    if not matches:
        return 0
    nums = [int(m) for m in matches if int(m) < 500]
    return max(nums) if nums else 0


def extraer_total(texto: str) -> float | None:
    matches = RE_TOTAL.findall(texto)
    for m in reversed(matches):  # el último match suele ser el total final
        try:
            v = float(m.replace(",", ""))
            if v > 50:
                return v
        except ValueError:
            continue
    return None


def extraer_num_partidas(texto: str) -> int:
    """Cuenta líneas que parecen ítems de cotización (tienen precio al final)."""
    lineas = texto.split("\n")
    count = 0
    for linea in lineas:
        if RE_PRECIO_FILA.search(linea.strip()) and len(linea.strip()) > 10:
            count += 1
    return min(count, 50)  # cap razonable


def extraer_fecha(texto: str) -> tuple[int | None, int | None]:
    meses_es = {
        "enero": 1, "febrero": 2, "marzo": 3, "abril": 4, "mayo": 5, "junio": 6,
        "julio": 7, "agosto": 8, "setiembre": 9, "septiembre": 9,
        "octubre": 10, "noviembre": 11, "diciembre": 12
    }
    for m in RE_FECHA.finditer(texto):
        g = m.groups()
        if g[2]:  # DD/MM/YYYY
            try:
                return int(g[2]), int(g[1])
            except Exception:
                pass
        elif g[5]:  # DD de MES del YYYY
            mes_str = g[4].lower() if g[4] else ""
            mes_num = meses_es.get(mes_str)
            try:
                return int(g[5]), mes_num
            except Exception:
                pass
    return None, None


def procesar_archivo(anio_carpeta: int, nombre_archivo: str) -> dict:
    ruta = os.path.join(BASE_DIR, str(anio_carpeta), nombre_archivo)
    ext = nombre_archivo.lower().split(".")[-1]

    if ext == "pdf":
        texto = extraer_texto_pdf(ruta)
    elif ext == "docx":
        texto = extraer_texto_docx(ruta)
    else:
        texto = ""

    # Features
    params  = detectar_parametros(texto)
    matrices = detectar_matrices(texto)
    anio, mes = extraer_fecha(texto)
    total   = extraer_total(texto)
    muestras = extraer_num_muestras(texto)
    partidas = extraer_num_partidas(texto)

    # Suma de parámetros detectados
    num_params = sum(params.values())
    num_matrices = sum(matrices.values())

    # Versión desde nombre
    version = 1
    vm = re.search(r"[vV](\d+)", nombre_archivo)
    if vm:
        version = int(vm.group(1))

    # RUC tipo desde texto
    rucs = RE_RUC.findall(texto)
    ruc_tipo = 0
    if rucs:
        if rucs[0].startswith("10"):
            ruc_tipo = 1
        elif rucs[0].startswith("20"):
            ruc_tipo = 2

    result = {
        "anio_carpeta":   anio_carpeta,
        "archivo":        nombre_archivo,
        "anio_final":     anio if anio else anio_carpeta,
        "mes_final":      mes if mes else 6,
        "num_version":    version,
        "ruc_tipo":       ruc_tipo,
        "num_parametros": num_params,
        "num_matrices":   num_matrices,
        "num_muestras":   muestras,
        "num_partidas":   partidas,
        "len_texto":      len(texto),
        "target":         total,
    }

    # Agregar flags de parámetros individuales
    result.update(params)
    result.update(matrices)

    return result, texto


def extraer_todo():
    inventario = pd.read_csv(
        os.path.join(os.path.dirname(__file__), "../../importaciones_cotizaciones/inventario_archivos.csv")
    )

    resultados = []
    textos_dict = {}

    total_archivos = len(inventario)
    for i, row in inventario.iterrows():
        anio = row["anio_carpeta"]
        archivo = row["archivo"]
        print(f"[{i+1}/{total_archivos}] {anio}/{archivo}")

        try:
            datos, texto = procesar_archivo(anio, archivo)
            resultados.append(datos)
            textos_dict[f"{anio}/{archivo}"] = texto[:2000]  # guardar primeros 2000 chars
        except Exception as e:
            print(f"  ❌ Error: {e}")
            resultados.append({"anio_carpeta": anio, "archivo": archivo, "error": str(e)})

    df = pd.DataFrame(resultados)

    # Eliminar duplicados por contenido (mismo hash → mismo archivo)
    df_inv = pd.read_csv(
        os.path.join(os.path.dirname(__file__), "../../importaciones_cotizaciones/inventario_archivos.csv")
    )
    # Marcar duplicados
    duplicados = df_inv[df_inv.duplicated(subset=["codigo_nombre"], keep=False)]["archivo"].tolist()
    # Quedarse con la versión más alta por código
    df["es_duplicado"] = df["archivo"].isin(duplicados)

    # Guardar CSV
    os.makedirs(os.path.dirname(OUT_CSV), exist_ok=True)
    df.to_csv(OUT_CSV, index=False)
    print(f"\n✅ CSV enriquecido guardado: {OUT_CSV}")
    print(f"   Total registros: {len(df)}")
    print(f"   Con target válido: {df['target'].notna().sum()}")

    # Guardar textos
    with open(OUT_TEXTOS, "w", encoding="utf-8") as f:
        json.dump(textos_dict, f, ensure_ascii=False, indent=2)
    print(f"   Textos guardados: {OUT_TEXTOS}")

    # Resumen de features
    print(f"\n📊 Distribución de features clave:")
    print(f"   num_parametros  media: {df['num_parametros'].mean():.1f}  max: {df['num_parametros'].max()}")
    print(f"   num_muestras    media: {df['num_muestras'].mean():.1f}  max: {df['num_muestras'].max()}")
    print(f"   num_partidas    media: {df['num_partidas'].mean():.1f}  max: {df['num_partidas'].max()}")

    return df


if __name__ == "__main__":
    extraer_todo()
