import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as comprasService from './compras.service';
import { sendError, sendSuccess } from '../../utils/response';

const proveedorSchema = z.object({
  razon_social: z.string().min(2, 'La razón social es obligatoria.'),
  correo: z.string().trim().email('Correo inválido.').optional().or(z.literal('')),
  telefono: z.string().trim().optional().or(z.literal('')),
  ruc: z.string().trim().optional().or(z.literal('')),
  activo: z.boolean().optional(),
});

const requerimientoDetalleSchema = z.object({
  id_item: z.string().min(1, 'Debe seleccionar un ítem.'),
  cantidad_solicitada: z.union([z.number(), z.string()]),
  unidad: z.string().trim().optional().or(z.literal('')),
});

const requerimientoSchema = z.object({
  codigo: z.string().min(2, 'El código es obligatorio.'),
  id_admin_solicitante: z.string().min(1, 'Debe indicar el solicitante.'),
  descripcion: z.string().trim().optional().or(z.literal('')),
  estado: z.string().optional(),
  detalles: z.array(requerimientoDetalleSchema).min(1, 'Debe incluir al menos un detalle.'),
});

const ordenCompraDetalleSchema = z.object({
  id_item: z.string().min(1, 'Debe seleccionar un ítem.'),
  cantidad: z.union([z.number(), z.string()]),
  precio_unit: z.union([z.number(), z.string()]).optional().or(z.literal('')),
});

const ordenCompraSchema = z.object({
  codigo: z.string().min(2, 'El código es obligatorio.'),
  id_proveedor: z.string().min(1, 'Debe seleccionar un proveedor.'),
  id_requerimiento: z.string().optional().or(z.literal('')),
  estado: z.string().optional(),
  fecha_entrega_est: z.string().optional().or(z.literal('')),
  detalles: z.array(ordenCompraDetalleSchema).min(1, 'Debe incluir al menos un detalle.'),
});

const recepcionDetalleSchema = z.object({
  id_orden_compra_detalle: z.string().min(1, 'Debe seleccionar un detalle.'),
  cantidad_recibida: z.union([z.number(), z.string()]),
});

const recepcionSchema = z.object({
  id_orden_compra: z.string().min(1, 'Debe seleccionar una orden de compra.'),
  id_almacen: z.string().min(1, 'Debe seleccionar un almacén.'),
  observaciones: z.string().trim().optional().or(z.literal('')),
  detalles: z.array(recepcionDetalleSchema).min(1, 'Debe incluir al menos un detalle.'),
});

const getIdParam = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
};

export const listProveedores = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const proveedores = await comprasService.listProveedores();
    sendSuccess(res, proveedores);
  } catch (err) {
    next(err);
  }
};

export const createProveedor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = proveedorSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del proveedor.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const proveedor = await comprasService.createProveedor({
      ...parsed.data,
      correo: parsed.data.correo || undefined,
      telefono: parsed.data.telefono || undefined,
      ruc: parsed.data.ruc || undefined,
    });

    sendSuccess(res, proveedor, 'Proveedor creado correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateProveedor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = proveedorSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar proveedor.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const proveedor = await comprasService.updateProveedor(getIdParam(req), {
      ...parsed.data,
      correo: parsed.data.correo || undefined,
      telefono: parsed.data.telefono || undefined,
      ruc: parsed.data.ruc || undefined,
    });

    sendSuccess(res, proveedor, 'Proveedor actualizado correctamente.');
  } catch (err) {
    next(err);
  }
};

export const deleteProveedor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const proveedor = await comprasService.deleteProveedor(getIdParam(req));
    sendSuccess(res, proveedor, 'Proveedor inhabilitado.');
  } catch (err) {
    next(err);
  }
};

export const listRequerimientos = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const requerimientos = await comprasService.listRequerimientos();
    sendSuccess(res, requerimientos);
  } catch (err) {
    next(err);
  }
};

export const createRequerimiento = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = requerimientoSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del requerimiento.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const requerimiento = await comprasService.createRequerimiento({
      codigo: parsed.data.codigo,
      id_admin_solicitante: parsed.data.id_admin_solicitante,
      descripcion: parsed.data.descripcion || undefined,
      estado: parsed.data.estado,
      detalles: parsed.data.detalles.map((detalle) => ({
        id_item: detalle.id_item,
        cantidad_solicitada: Number(detalle.cantidad_solicitada),
        unidad: detalle.unidad || undefined,
      })),
    });

    sendSuccess(res, requerimiento, 'Requerimiento creado correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateRequerimiento = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = requerimientoSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar requerimiento.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const requerimiento = await comprasService.updateRequerimiento(getIdParam(req), {
      codigo: parsed.data.codigo,
      id_admin_solicitante: parsed.data.id_admin_solicitante,
      descripcion: parsed.data.descripcion || undefined,
      estado: parsed.data.estado,
      detalles: parsed.data.detalles?.map((detalle) => ({
        id_item: detalle.id_item,
        cantidad_solicitada: Number(detalle.cantidad_solicitada),
        unidad: detalle.unidad || undefined,
      })),
    });

    sendSuccess(res, requerimiento, 'Requerimiento actualizado correctamente.');
  } catch (err) {
    next(err);
  }
};

export const deleteRequerimiento = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const requerimiento = await comprasService.deleteRequerimiento(getIdParam(req));
    sendSuccess(res, requerimiento, 'Requerimiento cancelado.');
  } catch (err) {
    next(err);
  }
};

export const listOrdenesCompra = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const ordenes = await comprasService.listOrdenesCompra();
    sendSuccess(res, ordenes);
  } catch (err) {
    next(err);
  }
};

export const createOrdenCompra = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = ordenCompraSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la orden de compra.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const orden = await comprasService.createOrdenCompra({
      codigo: parsed.data.codigo,
      id_proveedor: parsed.data.id_proveedor,
      id_requerimiento: parsed.data.id_requerimiento || null,
      estado: parsed.data.estado,
      fecha_entrega_est: parsed.data.fecha_entrega_est || undefined,
      detalles: parsed.data.detalles.map((detalle) => ({
        id_item: detalle.id_item,
        cantidad: Number(detalle.cantidad),
        precio_unit: detalle.precio_unit ? Number(detalle.precio_unit) : undefined,
      })),
    });

    sendSuccess(res, orden, 'Orden de compra creada correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateOrdenCompra = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = ordenCompraSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar orden de compra.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const orden = await comprasService.updateOrdenCompra(getIdParam(req), {
      codigo: parsed.data.codigo,
      id_proveedor: parsed.data.id_proveedor,
      id_requerimiento: parsed.data.id_requerimiento || undefined,
      estado: parsed.data.estado,
      fecha_entrega_est: parsed.data.fecha_entrega_est || undefined,
      detalles: parsed.data.detalles?.map((detalle) => ({
        id_item: detalle.id_item,
        cantidad: Number(detalle.cantidad),
        precio_unit: detalle.precio_unit ? Number(detalle.precio_unit) : undefined,
      })),
    });

    sendSuccess(res, orden, 'Orden de compra actualizada correctamente.');
  } catch (err) {
    next(err);
  }
};

export const deleteOrdenCompra = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const orden = await comprasService.deleteOrdenCompra(getIdParam(req));
    sendSuccess(res, orden, 'Orden de compra cancelada.');
  } catch (err) {
    next(err);
  }
};

export const listRecepciones = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const recepciones = await comprasService.listRecepciones();
    sendSuccess(res, recepciones);
  } catch (err) {
    next(err);
  }
};

export const createRecepcion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = recepcionSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la recepción.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const id_admin = req.user?.sub;
    if (!id_admin) {
      sendError(res, 'No se pudo identificar al administrador autenticado.', 401);
      return;
    }

    const recepcion = await comprasService.createRecepcion({
      id_orden_compra: parsed.data.id_orden_compra,
      id_almacen: parsed.data.id_almacen,
      id_admin,
      observaciones: parsed.data.observaciones || undefined,
      detalles: parsed.data.detalles.map((detalle) => ({
        id_orden_compra_detalle: detalle.id_orden_compra_detalle,
        cantidad_recibida: Number(detalle.cantidad_recibida),
      })),
    });

    sendSuccess(res, recepcion, 'Recepción registrada correctamente.', 201);
  } catch (err) {
    next(err);
  }
};
