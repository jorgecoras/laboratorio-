import prisma from '../../config/prisma';
import { env } from '../../config/env';
import logger from '../../utils/logger';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface PredictRequest {
  anio_final: number;
  mes_final: number;
  num_version?: number;
  ruc_tipo?: number;
  num_parametros?: number;
  num_matrices?: number;
  num_muestras?: number;
  num_partidas?: number;
  len_texto?: number;
  // parámetros analíticos
  ph?: number; dbo?: number; dqo?: number; conductividad?: number;
  oxigeno_disuelto?: number; solidos_totales?: number; coliformes?: number;
  arsenico?: number; plomo?: number; cadmio?: number; mercurio?: number;
  cromo?: number; zinc?: number; cobre?: number; hierro?: number;
  hidrocarburos?: number; tph?: number; material_part?: number; ruido?: number;
  // matrices
  agua_superficial?: number; agua_subterranea?: number; agua_residual?: number;
  suelo?: number; sedimento?: number; aire?: number; efluente?: number;
}

export interface PredictResponse {
  monto_estimado: number;
  modelo_usado: string;
  advertencia?: string | null;
}

// ─── HTTP al microservicio Python ─────────────────────────────────────────────

export const predecirMontoCotizacion = async (
  features: PredictRequest
): Promise<PredictResponse | null> => {
  try {
    const res = await fetch(`${ML_SERVICE_URL}/predict/cotizacion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(features),
      signal: AbortSignal.timeout(10000), // 10s timeout
    });

    if (!res.ok) {
      logger.warn(`ML service respondió ${res.status}`);
      return null;
    }

    return await res.json() as PredictResponse;
  } catch (err) {
    logger.warn('ML service no disponible, predicción omitida.', err);
    return null;
  }
};

export const obtenerMetricasModelo = async () => {
  const res = await fetch(`${ML_SERVICE_URL}/model/metrics`);
  if (!res.ok) throw Object.assign(new Error('No se pudieron obtener métricas del modelo.'), { statusCode: 503 });
  return res.json();
};

export const reentrenarModelo = async () => {
  const res = await fetch(`${ML_SERVICE_URL}/model/retrain`, { method: 'POST' });
  if (!res.ok) throw Object.assign(new Error('Error al reentrenar el modelo.'), { statusCode: 503 });
  return res.json();
};

// ─── Guardar predicción en BD ─────────────────────────────────────────────────

export const guardarPrediccion = async (params: {
  id_modelo_ml: string;
  id_version_cotizacion: string;
  valor_predicho: number;
  confianza?: number;
  features_usadas: Record<string, unknown>;
}) => {
  return prisma.ml_Prediccion.create({
    data: {
      id_modelo:             params.id_modelo_ml,
      id_version_cotizacion: params.id_version_cotizacion,
      valor_predicho:        params.valor_predicho,
      confianza:             params.confianza ?? null,
      features_usadas: params.features_usadas as Record<string, never>,
    },
  });
};

export const obtenerOCrearModeloActivo = async (): Promise<string> => {
  // Busca el modelo activo en BD, si no existe lo crea como placeholder
  const modelo = await prisma.ml_Modelo.findFirst({
    where: { estado: 'activo' },
    orderBy: { creado_en: 'desc' },
  });

  if (modelo) return modelo.id_modelo;

  // Busca el dataset histórico
  const dataset = await prisma.ml_Dataset.findFirst({
    where: { codigo: 'DS-COTIZACIONES-HISTORICAS-001' },
  });

  const id_dataset = dataset?.id_dataset ?? (await prisma.ml_Dataset.create({
    data: {
      codigo:      'DS-COTIZACIONES-HISTORICAS-001',
      nombre:      'Dataset Cotizaciones Históricas ROCAP',
      descripcion: 'Extraído de PDFs/DOCXs 2023-2026',
    },
  })).id_dataset;

  const nuevo = await prisma.ml_Modelo.create({
    data: {
      id_dataset,
      nombre:  'GradientBoosting-log1p-v1',
      tipo:    'regresion',
      estado:  'activo',
      version: '1.0',
    },
  });

  return nuevo.id_modelo;
};

export const listarDatasets = async () =>
  prisma.ml_Dataset.findMany({
    orderBy: { creado_en: 'desc' },
    include: { _count: { select: { ejemplos: true, modelos: true } } },
  });

export const crearDataset = async (data: { codigo: string; nombre: string; descripcion?: string }) =>
  prisma.ml_Dataset.create({ data });

export const listarModelos = async () =>
  prisma.ml_Modelo.findMany({
    orderBy: { creado_en: 'desc' },
    include: {
      dataset: { select: { nombre: true } },
      metricas: true,
      _count: { select: { predicciones: true } },
    },
  });

export const crearModelo = async (data: {
  id_dataset: string; nombre: string; tipo: string;
  estado?: string; version?: string;
}) =>
  prisma.ml_Modelo.create({ data });

export const crearPrediccion = async (data: {
  id_modelo: string; id_version_cotizacion?: string; id_item?: string;
  valor_predicho: number; confianza?: number; features_usadas?: Record<string, unknown>;
}) =>
  prisma.ml_Prediccion.create({
    data: {
      id_modelo:             data.id_modelo,
      id_version_cotizacion: data.id_version_cotizacion ?? null,
      id_item:               data.id_item ?? null,
      valor_predicho:        data.valor_predicho,
      confianza:             data.confianza ?? null,
      features_usadas:       (data.features_usadas ?? null) as Record<string, never>,
    },
  });

export const listarRecomendaciones = async () =>
  prisma.ml_RecomendacionReposicion.findMany({
    orderBy: { creado_en: 'desc' },
    take: 50,
    include: {
      prediccion: { select: { valor_predicho: true } },
      item:       { select: { nombre: true, codigo: true } },
      almacen:    { select: { nombre: true } },
    },
  });

export const crearRecomendacion = async (data: {
  id_prediccion: string; id_item: string; id_almacen: string;
  cantidad_sugerida: number; estado?: string; id_requerimiento?: string;
}) =>
  prisma.ml_RecomendacionReposicion.create({ data });

export const obtenerResumenML = async () => {
  const [datasets, modelos, predicciones, recomendaciones] = await Promise.all([
    prisma.ml_Dataset.count(),
    prisma.ml_Modelo.count(),
    prisma.ml_Prediccion.count(),
    prisma.ml_RecomendacionReposicion.count(),
  ]);
  return { datasets, modelos, predicciones, recomendaciones, total: datasets + modelos + predicciones + recomendaciones };
};

export const listarPrediccionesPorVersion = async (id_version: string) => {
  return prisma.ml_Prediccion.findMany({
    where: { id_version_cotizacion: id_version },
    orderBy: { creado_en: 'desc' },
  });
};

export const listarUltimasPredicciones = async (limite = 20) => {
  return prisma.ml_Prediccion.findMany({
    take: limite,
    orderBy: { creado_en: 'desc' },
    include: {
      modelo: { select: { nombre: true, tipo: true } },
      version_cotizacion: {
        select: {
          numero_version: true,
          cotizacion: { select: { codigo: true } },
        },
      },
    },
  });
};
