import { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { z } from 'zod';
import * as comercialService from './comercial.service';
import { sendError, sendSuccess } from '../../utils/response';

const clienteSchema = z.object({
  razon_social: z.string().min(2, 'La razón social es obligatoria.'),
  correo: z.string().email('Correo inválido.'),
  telefono: z.string().trim().optional().or(z.literal('')),
  direccion: z.string().trim().optional().or(z.literal('')),
  ruc: z.string().trim().optional().or(z.literal('')),
  activo: z.boolean().optional(),
});

const tipoServicioSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio.'),
  descripcion: z.string().trim().optional().or(z.literal('')),
  activo: z.boolean().optional(),
});

const servicioSchema = z.object({
  id_tipo_servicio: z.string().min(1, 'Debe seleccionar un tipo de servicio.'),
  codigo: z.string().min(2, 'El código es obligatorio.'),
  nombre: z.string().min(2, 'El nombre es obligatorio.'),
  descripcion: z.string().trim().optional().or(z.literal('')),
  activo: z.boolean().optional(),
});

const solicitudSchema = z.object({
  id_cliente: z.string().uuid(),
  descripcion: z.string().trim().optional().or(z.literal('')),
  detalles_ambientales: z.array(z.object({
    tipo_muestra: z.string().trim().optional().or(z.literal('')),
    matriz_ambiental: z.string().trim().optional().or(z.literal('')),
    descripcion: z.string().trim().optional().or(z.literal('')),
  })).optional(),
  ubicaciones_muestreo: z.array(z.object({
    nombre: z.string().trim().optional().or(z.literal('')),
    coordenadas: z.string().trim().optional().or(z.literal('')),
    descripcion: z.string().trim().optional().or(z.literal('')),
  })).optional(),
});

const cotizacionDetalleSchema = z.object({
  id_servicio: z.string().uuid(),
  cantidad: z.number().int().positive(),
  precio_unit: z.number().nonnegative().nullable().optional(),
  componentes: z.array(z.object({
    nombre: z.string().trim().min(1),
    tipo: z.string().trim().min(1),
    valor: z.number().nonnegative(),
  })).optional(),
});

const cotizacionCargoAdicionalSchema = z.object({
  nombre: z.string().trim().min(2).max(200),
  descripcion: z.string().trim().max(1000).optional().or(z.literal('')),
  cantidad: z.number().int().min(1).max(10000),
  precio_unit: z.number().min(0).max(9999999999.99),
});

const cotizacionDetallePrecioSchema = z.object({
  precio_unit: z.number().min(0).max(9999999999.99),
});

const cotizacionSchema = z.object({
  codigo: z.string().trim().min(1).optional(),
  id_cliente: z.string().uuid(),
  id_solicitud: z.string().uuid().nullable().optional(),
  detalles: z.array(cotizacionDetalleSchema).min(1),
});

const cotizacionManualLineaSchema = z.object({
  codigo: z.string().trim().min(1).max(60),
  matriz: z.enum(['AGUA', 'AIRE', 'SUELO', 'RUIDO']),
  nombre: z.string().trim().min(2).max(200),
  metodo: z.string().trim().max(300).optional().or(z.literal('')),
  acreditacion: z.string().trim().max(120).optional().or(z.literal('')),
  cantidad: z.number().int().min(1).max(10000),
  precio_unit: z.number().min(0).max(9999999999.99),
});

const cotizacionManualSchema = z.object({
  id_cliente: z.string().uuid(),
  id_solicitud: z.string().uuid().nullable().optional(),
  notas: z.string().trim().max(2000).optional().or(z.literal('')),
  plazo_dias: z.number().int().min(1).max(365).optional(),
  lineas: z.array(cotizacionManualLineaSchema).min(1).max(120),
  cargos: z.array(cotizacionCargoAdicionalSchema).max(20).optional(),
});

const getIdParam = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
};

export const listClientes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const clientes = await comercialService.listClientes();
    sendSuccess(res, clientes);
  } catch (err) {
    next(err);
  }
};

export const createCliente = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = clienteSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del cliente.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const cliente = await comercialService.createCliente({
      ...parsed.data,
      telefono: parsed.data.telefono || undefined,
      direccion: parsed.data.direccion || undefined,
      ruc: parsed.data.ruc || undefined,
    });

    sendSuccess(res, cliente, 'Cliente creado correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateCliente = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = clienteSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar cliente.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const cliente = await comercialService.updateCliente(getIdParam(req), {
      ...parsed.data,
      telefono: parsed.data.telefono || undefined,
      direccion: parsed.data.direccion || undefined,
      ruc: parsed.data.ruc || undefined,
    });

    sendSuccess(res, cliente, 'Cliente actualizado correctamente.');
  } catch (err) {
    next(err);
  }
};

export const deleteCliente = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cliente = await comercialService.deleteCliente(getIdParam(req));
    sendSuccess(res, cliente, 'Cliente inhabilitado.');
  } catch (err) {
    next(err);
  }
};

export const listTiposServicio = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tipos = await comercialService.listTiposServicio();
    sendSuccess(res, tipos);
  } catch (err) {
    next(err);
  }
};

export const createTipoServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = tipoServicioSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del tipo de servicio.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const tipo = await comercialService.createTipoServicio({
      ...parsed.data,
      descripcion: parsed.data.descripcion || undefined,
    });

    sendSuccess(res, tipo, 'Tipo de servicio creado correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateTipoServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = tipoServicioSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar tipo de servicio.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const tipo = await comercialService.updateTipoServicio(getIdParam(req), {
      ...parsed.data,
      descripcion: parsed.data.descripcion || undefined,
    });

    sendSuccess(res, tipo, 'Tipo de servicio actualizado correctamente.');
  } catch (err) {
    next(err);
  }
};

export const deleteTipoServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const tipo = await comercialService.deleteTipoServicio(getIdParam(req));
    sendSuccess(res, tipo, 'Tipo de servicio inhabilitado.');
  } catch (err) {
    next(err);
  }
};

export const listServicios = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const servicios = await comercialService.listServicios();
    sendSuccess(res, servicios);
  } catch (err) {
    next(err);
  }
};

export const createServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = servicioSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del servicio.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const servicio = await comercialService.createServicio({
      ...parsed.data,
      descripcion: parsed.data.descripcion || undefined,
    });

    sendSuccess(res, servicio, 'Servicio creado correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = servicioSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar servicio.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const servicio = await comercialService.updateServicio(getIdParam(req), {
      ...parsed.data,
      descripcion: parsed.data.descripcion || undefined,
    });

    sendSuccess(res, servicio, 'Servicio actualizado correctamente.');
  } catch (err) {
    next(err);
  }
};

export const deleteServicio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const servicio = await comercialService.deleteServicio(getIdParam(req));
    sendSuccess(res, servicio, 'Servicio inhabilitado.');
  } catch (err) {
    next(err);
  }
};

export const listSolicitudes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    sendSuccess(res, await comercialService.listSolicitudes());
  } catch (err) {
    next(err);
  }
};

export const createSolicitud = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = solicitudSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la solicitud.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const solicitud = await comercialService.createSolicitud(parsed.data);
    sendSuccess(res, solicitud, 'Solicitud registrada correctamente.', 201);
  } catch (err) {
    next(err);
  }
};

export const listCotizaciones = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    sendSuccess(res, await comercialService.listCotizaciones());
  } catch (err) {
    next(err);
  }
};

export const createCotizacion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = cotizacionSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la cotización.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const idAdmin = req.user?.tipo === 'admin' ? req.user.sub : null;
    if (!idAdmin) {
      sendError(res, 'Se requiere una sesión de administrador.', 403);
      return;
    }

    const cotizacion = await comercialService.createCotizacion({
      ...parsed.data,
      codigo: parsed.data.codigo || `COT-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
      id_admin: idAdmin,
      detalles: parsed.data.detalles,
    });
    sendSuccess(res, cotizacion, 'Cotización creada en borrador.', 201);
  } catch (err) {
    next(err);
  }
};

export const createCotizacionManual = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = cotizacionManualSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la cotización.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const idAdmin = req.user?.tipo === 'admin' ? req.user.sub : null;
    if (!idAdmin) {
      sendError(res, 'Se requiere una sesión de administrador.', 403);
      return;
    }

    const cotizacion = await comercialService.createCotizacionManual({
      ...parsed.data,
      id_admin: idAdmin,
      codigo: `COT-${new Date().getFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`,
      notas: parsed.data.notas || null,
    });
    sendSuccess(res, cotizacion, 'Cotización creada en borrador.', 201);
  } catch (err) {
    next(err);
  }
};

export const createCotizacionVersion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const idAdmin = req.user?.tipo === 'admin' ? req.user.sub : null;
    if (!idAdmin) {
      sendError(res, 'Se requiere una sesión de administrador.', 403);
      return;
    }
    const cotizacion = await comercialService.createCotizacionVersion(getIdParam(req), idAdmin);
    sendSuccess(res, cotizacion, 'Nueva versión creada en borrador.', 201);
  } catch (err) {
    next(err);
  }
};

export const addCotizacionDetalle = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = cotizacionDetalleSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del detalle.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const detalle = await comercialService.addCotizacionDetalle(getIdParam(req), parsed.data);
    sendSuccess(res, detalle, 'Servicio agregado a la versión.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateCotizacionDetallePrecio = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = cotizacionDetallePrecioSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Precio inválido.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const detalle = await comercialService.updateCotizacionDetallePrecio(getIdParam(req), parsed.data.precio_unit);
    sendSuccess(res, detalle, 'Precio del servicio actualizado.');
  } catch (err) {
    next(err);
  }
};

export const addCotizacionCargoAdicional = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = cotizacionCargoAdicionalSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del cargo adicional.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const cargo = await comercialService.addCotizacionCargoAdicional(getIdParam(req), parsed.data);
    sendSuccess(res, cargo, 'Cargo adicional agregado a la versión.', 201);
  } catch (err) {
    next(err);
  }
};

export const sendCotizacion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cotizacion = await comercialService.sendCotizacion(getIdParam(req), req.user!.sub);
    sendSuccess(res, cotizacion, 'Cotización enviada al portal del cliente.');
  } catch (err) {
    next(err);
  }
};

export const deleteCotizacion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const cotizacion = await comercialService.deleteCotizacion(getIdParam(req));
    sendSuccess(res, cotizacion, 'Cotización eliminada.');
  } catch (err) {
    next(err);
  }
};
