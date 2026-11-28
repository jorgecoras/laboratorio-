import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as auditoriaService from './auditoria.service';
import { sendError, sendSuccess } from '../../utils/response';

const eventoSchema = z.object({
  id_registro: z.string().trim().optional().or(z.literal('')),
  id_admin: z.string().trim().optional().or(z.literal('')),
  tabla: z.string().trim().optional().or(z.literal('')),
  accion: z.string().min(2, 'La acción es obligatoria.'),
  ip: z.string().trim().optional().or(z.literal('')),
});

export const listEventos = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const eventos = await auditoriaService.listEventos();
    sendSuccess(res, eventos);
  } catch (error) {
    next(error);
  }
};

export const createEvento = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = eventoSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para el evento de auditoría.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const evento = await auditoriaService.createEvento({
      id_registro: parsed.data.id_registro || null,
      id_admin: parsed.data.id_admin || null,
      tabla: parsed.data.tabla || null,
      accion: parsed.data.accion,
      ip: parsed.data.ip || null,
      datos_antes: req.body.datos_antes ?? null,
      datos_despues: req.body.datos_despues ?? null,
    });

    sendSuccess(res, evento, 'Evento registrado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const getResumen = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resumen = await auditoriaService.getResumen();
    sendSuccess(res, resumen);
  } catch (error) {
    next(error);
  }
};
