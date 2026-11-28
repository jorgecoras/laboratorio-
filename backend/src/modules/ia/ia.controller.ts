import { Request, Response, NextFunction } from 'express';
import * as iaService from './ia.service';
import { sendSuccess, sendError } from '../../utils/response';

export const sugerir = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { texto } = req.body;
    if (!texto) { sendError(res, 'Se requiere el campo texto.', 400); return; }
    const sugerencias = await iaService.sugerirDescripcion(texto);
    sendSuccess(res, { sugerencias });
  } catch (err) { next(err); }
};

export const mejorar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { texto } = req.body;
    if (!texto) { sendError(res, 'Se requiere el campo texto.', 400); return; }
    const mejorado = await iaService.mejorarDescripcion(texto);
    sendSuccess(res, { texto: mejorado });
  } catch (err) { next(err); }
};

export const chat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { mensaje, historial } = req.body;
    if (!mensaje) { sendError(res, 'Se requiere el campo mensaje.', 400); return; }
    const respuesta = await iaService.chatAsistente(mensaje, historial ?? []);
    sendSuccess(res, { respuesta });
  } catch (err) { next(err); }
};
