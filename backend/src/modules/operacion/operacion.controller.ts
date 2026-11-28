import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as operacionService from './operacion.service';
import { sendError, sendSuccess } from '../../utils/response';

const ordenServicioSchema = z.object({
  codigo: z.string().min(2, 'El código es obligatorio.'),
  id_version_cotizacion: z.string().min(1, 'Debe indicar la versión de cotización.'),
  estado: z.string().optional(),
  fecha_inicio: z.string().optional().or(z.literal('')),
  fecha_fin_estimada: z.string().optional().or(z.literal('')),
  fecha_fin_real: z.string().optional().or(z.literal('')),
});

const costoRealSchema = z.object({
  id_orden_servicio: z.string().min(1, 'Debe indicar la orden de servicio.'),
  concepto: z.string().min(2, 'El concepto es obligatorio.'),
  monto: z.union([z.number(), z.string()]),
  fecha: z.string().optional().or(z.literal('')),
});

const getIdParam = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
};

export const listOrdenesServicio = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ordenes = await operacionService.listOrdenesServicio();
    sendSuccess(res, ordenes);
  } catch (error) {
    next(error);
  }
};

export const createOrdenServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = ordenServicioSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la orden de servicio.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const orden = await operacionService.createOrdenServicio({
      ...parsed.data,
      estado: parsed.data.estado || 'programada',
      fecha_inicio: parsed.data.fecha_inicio || undefined,
      fecha_fin_estimada: parsed.data.fecha_fin_estimada || undefined,
      fecha_fin_real: parsed.data.fecha_fin_real || undefined,
    });

    sendSuccess(res, orden, 'Orden de servicio creada correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const updateOrdenServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = ordenServicioSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar la orden de servicio.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const orden = await operacionService.updateOrdenServicio(getIdParam(req), {
      ...parsed.data,
      estado: parsed.data.estado || undefined,
      fecha_inicio: parsed.data.fecha_inicio || undefined,
      fecha_fin_estimada: parsed.data.fecha_fin_estimada || undefined,
      fecha_fin_real: parsed.data.fecha_fin_real || undefined,
    });

    sendSuccess(res, orden, 'Orden de servicio actualizada correctamente.');
  } catch (error) {
    next(error);
  }
};

export const deleteOrdenServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const orden = await operacionService.deleteOrdenServicio(getIdParam(req));
    sendSuccess(res, orden, 'Orden de servicio cancelada.');
  } catch (error) {
    next(error);
  }
};

export const listCostosReales = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ordenId = getIdParam(req);
    const costos = await operacionService.listCostosReales(ordenId);
    sendSuccess(res, costos);
  } catch (error) {
    next(error);
  }
};

export const createCostoReal = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = costoRealSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del costo real.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const costo = await operacionService.createCostoReal({
      ...parsed.data,
      monto: Number(parsed.data.monto),
      fecha: parsed.data.fecha || undefined,
    });

    sendSuccess(res, costo, 'Costo real registrado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const getResumen = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resumen = await operacionService.getResumen();
    sendSuccess(res, resumen);
  } catch (error) {
    next(error);
  }
};
