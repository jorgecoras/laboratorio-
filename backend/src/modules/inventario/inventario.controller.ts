import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as inventarioService from './inventario.service';
import { sendError, sendSuccess } from '../../utils/response';

const almacenSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio.'),
  ubicacion: z.string().trim().optional().or(z.literal('')),
  activo: z.boolean().optional(),
});

const itemSchema = z.object({
  codigo: z.string().min(2, 'El código es obligatorio.'),
  nombre: z.string().min(2, 'El nombre es obligatorio.'),
  descripcion: z.string().trim().optional().or(z.literal('')),
  unidad: z.string().trim().optional().or(z.literal('')),
  stock_minimo: z.union([z.number(), z.string()]).optional(),
  activo: z.boolean().optional(),
});

const loteSchema = z.object({
  id_item: z.string().min(1, 'Debe seleccionar un ítem.'),
  codigo_lote: z.string().trim().optional().or(z.literal('')),
  fecha_venc: z.string().optional().or(z.literal('')),
  cantidad: z.union([z.number(), z.string()]).optional().default(0),
});

const movimientoSchema = z.object({
  id_almacen: z.string().min(1, 'Debe seleccionar un almacén.'),
  id_lote: z.string().min(1, 'Debe seleccionar un lote.'),
  tipo: z.enum(['entrada', 'salida', 'ajuste', 'traslado']),
  cantidad: z.union([z.number(), z.string()]),
  referencia: z.string().trim().optional().or(z.literal('')),
});

const getIdParam = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
};

export const listAlmacenes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const almacenes = await inventarioService.listAlmacenes();
    sendSuccess(res, almacenes);
  } catch (err) {
    next(err);
  }
};

export const createAlmacen = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = almacenSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del almacén.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const almacen = await inventarioService.createAlmacen({
      ...parsed.data,
      ubicacion: parsed.data.ubicacion || undefined,
    });

    sendSuccess(res, almacen, 'Almacén creado correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateAlmacen = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = almacenSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar almacén.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const almacen = await inventarioService.updateAlmacen(getIdParam(req), {
      ...parsed.data,
      ubicacion: parsed.data.ubicacion || undefined,
    });

    sendSuccess(res, almacen, 'Almacén actualizado correctamente.');
  } catch (err) {
    next(err);
  }
};

export const deleteAlmacen = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const almacen = await inventarioService.deleteAlmacen(getIdParam(req));
    sendSuccess(res, almacen, 'Almacén inhabilitado.');
  } catch (err) {
    next(err);
  }
};

export const listItems = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const items = await inventarioService.listItems();
    sendSuccess(res, items);
  } catch (err) {
    next(err);
  }
};

export const createItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = itemSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del ítem.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const item = await inventarioService.createItem({
      ...parsed.data,
      descripcion: parsed.data.descripcion || undefined,
      unidad: parsed.data.unidad || undefined,
      stock_minimo: parsed.data.stock_minimo !== undefined ? Number(parsed.data.stock_minimo) : undefined,
    });

    sendSuccess(res, item, 'Ítem creado correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = itemSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar ítem.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const item = await inventarioService.updateItem(getIdParam(req), {
      ...parsed.data,
      descripcion: parsed.data.descripcion || undefined,
      unidad: parsed.data.unidad || undefined,
      stock_minimo: parsed.data.stock_minimo !== undefined ? Number(parsed.data.stock_minimo) : undefined,
    });

    sendSuccess(res, item, 'Ítem actualizado correctamente.');
  } catch (err) {
    next(err);
  }
};

export const deleteItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const item = await inventarioService.deleteItem(getIdParam(req));
    sendSuccess(res, item, 'Ítem inhabilitado.');
  } catch (err) {
    next(err);
  }
};

export const listLotes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const lotes = await inventarioService.listLotes();
    sendSuccess(res, lotes);
  } catch (err) {
    next(err);
  }
};

export const createLote = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = loteSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del lote.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const lote = await inventarioService.createLote({
      ...parsed.data,
      codigo_lote: parsed.data.codigo_lote || undefined,
      fecha_venc: parsed.data.fecha_venc || undefined,
      cantidad: Number(parsed.data.cantidad ?? 0),
    });

    sendSuccess(res, lote, 'Lote creado correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const listMovimientos = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const movimientos = await inventarioService.listMovimientos();
    sendSuccess(res, movimientos);
  } catch (err) {
    next(err);
  }
};

export const createMovimiento = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = movimientoSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del movimiento.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const id_admin = req.user?.sub;
    if (!id_admin) {
      sendError(res, 'No se pudo identificar al administrador autenticado.', 401);
      return;
    }

    const movimiento = await inventarioService.createMovimiento({
      ...parsed.data,
      id_admin,
      cantidad: Number(parsed.data.cantidad),
      referencia: parsed.data.referencia || undefined,
    });

    sendSuccess(res, movimiento, 'Movimiento registrado correctamente.', 201);
  } catch (err) {
    next(err);
  }
};
