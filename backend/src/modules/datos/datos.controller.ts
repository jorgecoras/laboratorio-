import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as datosService from './datos.service';
import { sendError, sendSuccess } from '../../utils/response';

const fuenteRecopilacionSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio.'),
  tipo: z.string().trim().optional().or(z.literal('')),
  descripcion: z.string().trim().optional().or(z.literal('')),
});

const loteRecopilacionSchema = z.object({
  id_fuente: z.string().min(1, 'Debe seleccionar una fuente.'),
  estado: z.string().trim().optional().or(z.literal('')),
});

const registroRecopiladoSchema = z.object({
  id_lote_captura: z.string().min(1, 'Debe seleccionar un lote.'),
  id_origen: z.string().trim().optional().or(z.literal('')),
  datos_raw: z.any().optional(),
  procesado: z.boolean().optional(),
});

const documentoHistoricoSchema = z.object({
  id_cotizacion: z.string().trim().optional().or(z.literal('')),
  id_version: z.string().trim().optional().or(z.literal('')),
  id_proveedor: z.string().trim().optional().or(z.literal('')),
  id_cliente: z.string().trim().optional().or(z.literal('')),
  revisado_por: z.string().trim().optional().or(z.literal('')),
  url_archivo: z.string().trim().optional().or(z.literal('')),
  descripcion: z.string().trim().optional().or(z.literal('')),
});

export const listFuentesRecopilacion = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const fuentes = await datosService.listFuentesRecopilacion();
    sendSuccess(res, fuentes);
  } catch (error) {
    next(error);
  }
};

export const createFuenteRecopilacion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = fuenteRecopilacionSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la fuente de recopilación.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const fuente = await datosService.createFuenteRecopilacion({
      nombre: parsed.data.nombre,
      tipo: parsed.data.tipo || null,
      descripcion: parsed.data.descripcion || null,
    });

    sendSuccess(res, fuente, 'Fuente creada correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const listLotesRecopilacion = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lotes = await datosService.listLotesRecopilacion();
    sendSuccess(res, lotes);
  } catch (error) {
    next(error);
  }
};

export const createLoteRecopilacion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = loteRecopilacionSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del lote de recopilación.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const lote = await datosService.createLoteRecopilacion({
      id_fuente: parsed.data.id_fuente,
      estado: parsed.data.estado || 'en_proceso',
      id_admin: req.user?.sub ?? '',
    });

    sendSuccess(res, lote, 'Lote de recopilación creado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const listRegistrosRecopilados = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const registros = await datosService.listRegistrosRecopilados();
    sendSuccess(res, registros);
  } catch (error) {
    next(error);
  }
};

export const createRegistroRecopilado = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = registroRecopiladoSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del registro recopilado.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const registro = await datosService.createRegistroRecopilado({
      id_lote_captura: parsed.data.id_lote_captura,
      id_origen: parsed.data.id_origen || null,
      datos_raw: parsed.data.datos_raw ?? null,
      procesado: parsed.data.procesado ?? false,
    });

    sendSuccess(res, registro, 'Registro guardado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const listDocumentosHistoricos = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const documentos = await datosService.listDocumentosHistoricos();
    sendSuccess(res, documentos);
  } catch (error) {
    next(error);
  }
};

export const createDocumentoHistorico = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = documentoHistoricoSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del documento histórico.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const documento = await datosService.createDocumentoHistorico({
      id_cotizacion: parsed.data.id_cotizacion || null,
      id_version: parsed.data.id_version || null,
      id_proveedor: parsed.data.id_proveedor || null,
      id_cliente: parsed.data.id_cliente || null,
      revisado_por: parsed.data.revisado_por || null,
      url_archivo: parsed.data.url_archivo || null,
      descripcion: parsed.data.descripcion || null,
    });

    sendSuccess(res, documento, 'Documento histórico registrado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const getResumen = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resumen = await datosService.getResumen();
    sendSuccess(res, resumen);
  } catch (error) {
    next(error);
  }
};
