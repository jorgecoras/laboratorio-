import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as reportesService from './reportes.service';
import { sendError, sendSuccess } from '../../utils/response';

const reporteGeneradoSchema = z.object({
  tipo: z.string().min(2, 'El tipo es obligatorio.'),
  url_archivo: z.string().trim().optional().or(z.literal('')),
  parametros: z.any().optional(),
});

const indicadorHistoricoSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio.'),
  valor: z.union([z.number(), z.string()]),
  periodo: z.string().min(2, 'El periodo es obligatorio.'),
  fecha: z.string().optional().or(z.literal('')),
});

const consultaGuardadaSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio.'),
  query_json: z.any().optional(),
});

export const listReportesGenerados = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const reportes = await reportesService.listReportesGenerados();
    sendSuccess(res, reportes);
  } catch (error) {
    next(error);
  }
};

export const createReporteGenerado = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = reporteGeneradoSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del reporte.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const reporte = await reportesService.createReporteGenerado({
      id_admin: req.user?.sub ?? '',
      tipo: parsed.data.tipo,
      parametros: parsed.data.parametros ?? null,
      url_archivo: parsed.data.url_archivo || null,
    });

    sendSuccess(res, reporte, 'Reporte generado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const listIndicadoresHistoricos = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const indicadores = await reportesService.listIndicadoresHistoricos();
    sendSuccess(res, indicadores);
  } catch (error) {
    next(error);
  }
};

export const createIndicadorHistorico = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = indicadorHistoricoSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del indicador histórico.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const indicador = await reportesService.createIndicadorHistorico({
      nombre: parsed.data.nombre,
      valor: Number(parsed.data.valor),
      periodo: parsed.data.periodo,
      fecha: parsed.data.fecha || undefined,
    });

    sendSuccess(res, indicador, 'Indicador guardado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const listConsultasGuardadas = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const consultas = await reportesService.listConsultasGuardadas();
    sendSuccess(res, consultas);
  } catch (error) {
    next(error);
  }
};

export const createConsultaGuardada = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = consultaGuardadaSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la consulta guardada.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const consulta = await reportesService.createConsultaGuardada({
      id_admin: req.user?.sub ?? '',
      nombre: parsed.data.nombre,
      query_json: parsed.data.query_json ?? {},
    });

    sendSuccess(res, consulta, 'Consulta guardada correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const getResumen = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resumen = await reportesService.getResumen();
    sendSuccess(res, resumen);
  } catch (error) {
    next(error);
  }
};
