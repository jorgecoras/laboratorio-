import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as authService from './auth.service';
import { sendSuccess, sendError } from '../../utils/response';

const loginSchema = z.object({
  correo: z.string().email('Correo inválido.'),
  contrasena: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres.'),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const result = await authService.loginAdmin({
      correo: parsed.data.correo,
      contrasena: parsed.data.contrasena,
      ip: req.ip,
    });

    sendSuccess(res, result, 'Login exitoso.');
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = refreshSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Refresh token requerido.', 400);
      return;
    }

    const result = await authService.refreshTokenAdmin(parsed.data.refreshToken);
    sendSuccess(res, result, 'Token renovado.');
  } catch (err) {
    next(err);
  }
};

export const me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const admin = await authService.getMe(req.user!.sub);
    sendSuccess(res, admin);
  } catch (err) {
    next(err);
  }
};
