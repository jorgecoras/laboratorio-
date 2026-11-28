import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { sendError } from '../utils/response';

export interface JwtPayload {
  sub: string;
  correo: string;
  tipo: 'admin' | 'cliente';
  id_cliente?: string;
  iat?: number;
  exp?: number;
}

// Extiende el tipo de Request para incluir el usuario autenticado
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendError(res, 'Token de acceso requerido.', 401);
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = payload;
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      sendError(res, 'Token expirado.', 401);
      return;
    }
    sendError(res, 'Token inválido.', 401);
  }
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.tipo !== 'admin') {
    sendError(res, 'Acceso denegado. Se requieren permisos de administrador.', 403);
    return;
  }
  next();
};

export const requireClient = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.tipo !== 'cliente' || !req.user.id_cliente) {
    sendError(res, 'Acceso denegado. Se requieren permisos de cliente.', 403);
    return;
  }
  next();
};
