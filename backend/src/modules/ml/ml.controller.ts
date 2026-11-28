import { Request, Response, NextFunction } from 'express';
import * as mlService from './ml.service';
import { sendSuccess, sendError } from '../../utils/response';

export const predecir = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const features = req.body as mlService.PredictRequest;
    if (!features.anio_final || !features.mes_final) {
      sendError(res, 'Se requieren anio_final y mes_final.', 400);
      return;
    }
    const prediccion = await mlService.predecirMontoCotizacion(features);
    if (!prediccion) { sendError(res, 'El servicio ML no está disponible.', 503); return; }
    sendSuccess(res, prediccion, 'Predicción generada.');
  } catch (err) { next(err); }
};

export const metricas = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await mlService.obtenerMetricasModelo();
    sendSuccess(res, data);
  } catch (err) { next(err); }
};

export const reentrenar = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await mlService.reentrenarModelo();
    sendSuccess(res, data, 'Modelo reentrenado exitosamente.');
  } catch (err) { next(err); }
};

export const prediccionesPorVersion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id_version = Array.isArray(req.params.id_version) ? req.params.id_version[0] : req.params.id_version;
    sendSuccess(res, await mlService.listarPrediccionesPorVersion(id_version));
  } catch (err) { next(err); }
};

export const ultimasPredicciones = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const limite = parseInt(req.query.limite as string) || 20;
    sendSuccess(res, await mlService.listarUltimasPredicciones(limite));
  } catch (err) { next(err); }
};

// ─── Datasets ─────────────────────────────────────────────────────────────────

export const getDatasets = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try { sendSuccess(res, await mlService.listarDatasets()); } catch (err) { next(err); }
};

export const createDataset = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { codigo, nombre, descripcion } = req.body;
    if (!codigo || !nombre) { sendError(res, 'codigo y nombre son requeridos.', 400); return; }
    sendSuccess(res, await mlService.crearDataset({ codigo, nombre, descripcion }), 'Dataset creado.', 201);
  } catch (err) { next(err); }
};

// ─── Modelos ──────────────────────────────────────────────────────────────────

export const getModelos = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try { sendSuccess(res, await mlService.listarModelos()); } catch (err) { next(err); }
};

export const createModelo = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id_dataset, nombre, tipo, estado, version } = req.body;
    if (!id_dataset || !nombre || !tipo) { sendError(res, 'id_dataset, nombre y tipo son requeridos.', 400); return; }
    sendSuccess(res, await mlService.crearModelo({ id_dataset, nombre, tipo, estado, version }), 'Modelo registrado.', 201);
  } catch (err) { next(err); }
};

// ─── Predicciones ─────────────────────────────────────────────────────────────

export const createPrediccion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id_modelo, id_version_cotizacion, id_item, valor_predicho, confianza, features_usadas } = req.body;
    if (!id_modelo || valor_predicho === undefined) { sendError(res, 'id_modelo y valor_predicho son requeridos.', 400); return; }
    sendSuccess(res, await mlService.crearPrediccion({ id_modelo, id_version_cotizacion, id_item, valor_predicho: Number(valor_predicho), confianza: confianza ? Number(confianza) : undefined, features_usadas }), 'Predicción registrada.', 201);
  } catch (err) { next(err); }
};

// ─── Recomendaciones ──────────────────────────────────────────────────────────

export const getRecomendaciones = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try { sendSuccess(res, await mlService.listarRecomendaciones()); } catch (err) { next(err); }
};

export const createRecomendacion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id_prediccion, id_item, id_almacen, cantidad_sugerida, estado, id_requerimiento } = req.body;
    if (!id_prediccion || !id_item || !id_almacen || cantidad_sugerida === undefined) {
      sendError(res, 'id_prediccion, id_item, id_almacen y cantidad_sugerida son requeridos.', 400); return;
    }
    sendSuccess(res, await mlService.crearRecomendacion({ id_prediccion, id_item, id_almacen, cantidad_sugerida: Number(cantidad_sugerida), estado, id_requerimiento }), 'Recomendación registrada.', 201);
  } catch (err) { next(err); }
};

// ─── Resumen ──────────────────────────────────────────────────────────────────

export const resumen = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try { sendSuccess(res, await mlService.obtenerResumenML()); } catch (err) { next(err); }
};
