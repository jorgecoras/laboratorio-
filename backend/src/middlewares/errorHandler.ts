import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import logger from '../utils/logger';

export interface AppError extends Error {
  statusCode?: number;
}

export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  logger.error(err.message, { stack: err.stack });

  // Errores de Prisma
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ success: false, message: 'El registro ya existe (duplicado).' });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ success: false, message: 'Registro no encontrado.' });
      return;
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({ success: false, message: 'Datos inválidos enviados a la base de datos.' });
    return;
  }

  const status = err.statusCode || 500;
  const message = status === 500 ? 'Error interno del servidor.' : err.message;
  res.status(status).json({ success: false, message });
};

export const notFound = (_req: Request, res: Response): void => {
  res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
};
