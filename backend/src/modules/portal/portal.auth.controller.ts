import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as authService from './portal.auth.service';
import { sendSuccess, sendError } from '../../utils/response';

const registerSchema = z.object({
  razon_social: z.string().min(2, 'La razón social es obligatoria.'),
  correo:       z.string().email('Correo inválido.'),
  contrasena:   z.string().min(6, 'Mínimo 6 caracteres.'),
  ruc:          z.string().trim().optional(),
  telefono:     z.string().trim().optional(),
});

const loginSchema = z.object({
  correo:     z.string().email('Correo inválido.'),
  contrasena: z.string().min(1, 'Contraseña requerida.'),
});

const crearUsuarioSchema = z.object({
  correo:     z.string().email('Correo inválido.'),
  contrasena: z.string().min(6, 'Mínimo 6 caracteres.'),
});

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const result = await authService.registerCliente(parsed.data);
    sendSuccess(res, result, 'Cuenta creada correctamente. Ya puedes iniciar sesión.', 201);
  } catch (err) { next(err); }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const result = await authService.loginCliente(parsed.data);
    sendSuccess(res, result, 'Login exitoso.');
  } catch (err) { next(err); }
};

export const crearUsuario = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id_cliente = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const parsed = crearUsuarioSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const result = await authService.crearUsuarioCliente({ id_cliente, ...parsed.data });
    sendSuccess(res, result, 'Usuario cliente creado correctamente.', 201);
  } catch (err) { next(err); }
};
