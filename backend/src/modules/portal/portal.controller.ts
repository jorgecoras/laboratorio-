import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as portalService from './portal.service';
import { sendError, sendSuccess } from '../../utils/response';

const envioSchema = z.object({
  id_version: z.string().min(1, 'Debe seleccionar la versión.'),
  id_cliente: z.string().min(1, 'Debe seleccionar el cliente.'),
  id_admin: z.string().min(1, 'Debe identificar al administrador.'),
  estado: z.string().optional(),
});

const respuestaSchema = z.object({
  id_envio: z.string().min(1, 'Debe seleccionar el envío.'),
  id_usuario_cliente: z.string().min(1, 'Debe identificar el usuario cliente.'),
  decision: z.enum(['aprobada', 'rechazada']),
  comentario: z.string().trim().optional().or(z.literal('')),
});

const mensajeSchema = z.object({
  id_solicitud: z.string().trim().optional().or(z.literal('')),
  id_admin: z.string().trim().optional().or(z.literal('')),
  id_usuario_cliente: z.string().trim().optional().or(z.literal('')),
  contenido: z.string().min(1, 'El contenido es obligatorio.'),
});

const entregaInformeSchema = z.object({
  id_informe: z.string().min(1, 'Debe seleccionar el informe.'),
  id_cliente: z.string().min(1, 'Debe seleccionar el cliente.'),
  id_admin: z.string().min(1, 'Debe indicar al administrador.'),
});

const clienteSolicitudSchema = z.object({
  descripcion: z.string().trim().max(2000).optional().default(''),
  servicios: z.array(z.object({
    id_servicio: z.string().min(1),
    cantidad: z.number().int().min(1).max(10000),
  })).max(30).default([]),
}).superRefine((request, context) => {
  if (request.descripcion.length < 10 && request.servicios.length === 0) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['descripcion'],
      message: 'Describe el servicio (mínimo 10 caracteres) o selecciona al menos un servicio del catálogo.',
    });
  }
  const serviceIds = request.servicios.map((service) => service.id_servicio);
  if (new Set(serviceIds).size !== serviceIds.length) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['servicios'],
      message: 'No repitas un servicio; actualiza su cantidad.',
    });
  }
});

const clienteRespuestaSchema = z.object({
  id_envio: z.string().min(1),
  decision: z.enum(['aprobada', 'rechazada']),
  comentario: z.string().trim().max(2000).optional().or(z.literal('')),
});

const clienteMensajeSchema = z.object({
  id_solicitud: z.string().min(1),
  contenido: z.string().trim().min(1, 'El mensaje no puede estar vacío.').max(2000),
});

const solicitudEstadoSchema = z.object({
  estado: z.enum(['pendiente', 'en_proceso', 'cancelada']),
});

const crearCotizacionSolicitudSchema = z.object({
  detalles: z.array(z.object({
    id_servicio: z.string().min(1),
    cantidad: z.number().int().min(1).max(10000),
    precio_unit: z.number().min(0).max(9999999999.99),
  })).min(1).max(50).superRefine((detalles, context) => {
    const ids = detalles.map((detalle) => detalle.id_servicio);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'No repitas un servicio; ajusta su cantidad.' });
    }
  }),
  notas: z.string().trim().max(2000).optional(),
  plazo_dias: z.number().int().min(1).max(365),
  condiciones: z.string().trim().max(2000).optional(),
});

export const getClientPortal = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await portalService.getClientPortal(req.user!.id_cliente!, req.user!.sub);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

export const getClientServiceCatalog = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const catalog = await portalService.getClientServiceCatalog();
    sendSuccess(res, catalog);
  } catch (error) {
    next(error);
  }
};

export const createClientRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = clienteSolicitudSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, parsed.error.issues[0]?.message ?? 'Revisa la información de la solicitud.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const solicitud = await portalService.createClientRequest(
      req.user!.id_cliente!,
      parsed.data.descripcion,
      parsed.data.servicios
    );
    sendSuccess(res, solicitud, 'Solicitud enviada correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const respondToClientQuote = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = clienteRespuestaSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para responder la cotización.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const respuesta = await portalService.respondToClientQuote(
      req.user!.id_cliente!,
      req.user!.sub,
      { ...parsed.data, comentario: parsed.data.comentario || null }
    );
    sendSuccess(res, respuesta, 'Respuesta registrada correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const createClientMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = clienteMensajeSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Escribe un mensaje válido.', 400, parsed.error.flatten().fieldErrors);
      return;
    }
    const mensaje = await portalService.createClientMessage(
      req.user!.id_cliente!,
      req.user!.sub,
      parsed.data.id_solicitud,
      parsed.data.contenido
    );
    sendSuccess(res, mensaje, 'Mensaje enviado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const listClientRequests = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const solicitudes = await portalService.listClientRequests();
    sendSuccess(res, solicitudes);
  } catch (error) {
    next(error);
  }
};

export const updateClientRequestStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const idSolicitud = z.string().min(1).safeParse(req.params.idSolicitud);
    const parsed = solicitudEstadoSchema.safeParse(req.body);
    if (!idSolicitud.success || !parsed.success) {
      sendError(res, 'Datos inválidos para actualizar la solicitud.', 400);
      return;
    }

    const solicitud = await portalService.updateClientRequestStatus(idSolicitud.data, parsed.data.estado);
    sendSuccess(res, solicitud, 'Estado de solicitud actualizado correctamente.');
  } catch (error) {
    next(error);
  }
};

export const createAndSendRequestQuote = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const idSolicitud = z.string().min(1).safeParse(req.params.idSolicitud);
    if (!idSolicitud.success) {
      sendError(res, 'No se encontró el identificador de la solicitud.', 400);
      return;
    }

    const parsed = crearCotizacionSolicitudSchema.safeParse(req.body);
    if (!parsed.success) {
      const details = parsed.error.issues
        .map((issue) => `${issue.path.join('.') || 'cotización'}: ${issue.message}`)
        .join(' ');
      sendError(res, `Revisa los datos de la cotización. ${details}`, 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const result = await portalService.createAndSendRequestQuote(
      idSolicitud.data,
      req.user!.sub,
      parsed.data
    );
    sendSuccess(res, result, 'Cotización enviada al portal del cliente.', 201);
  } catch (error) {
    next(error);
  }
};

export const reintentarBorrador = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const idSolicitud = z.string().min(1).safeParse(req.params.idSolicitud);
    if (!idSolicitud.success) {
      sendError(res, 'No se encontró el identificador de la solicitud.', 400);
      return;
    }

    const solicitud = await portalService.reintentarBorrador(idSolicitud.data);
    sendSuccess(res, solicitud, 'Borrador regenerado correctamente.');
  } catch (error) {
    next(error);
  }
};

export const listEnviosCotizacion = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const envios = await portalService.listEnviosCotizacion();
    sendSuccess(res, envios);
  } catch (error) {
    next(error);
  }
};

export const createEnvioCotizacion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = envioSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del envío.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const envio = await portalService.createEnvioCotizacion({
      ...parsed.data,
      estado: parsed.data.estado || 'enviada',
    });

    sendSuccess(res, envio, 'Cotización enviada correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const listRespuestasCotizacion = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const respuestas = await portalService.listRespuestasCotizacion();
    sendSuccess(res, respuestas);
  } catch (error) {
    next(error);
  }
};

export const createRespuestaCotizacion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = respuestaSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la respuesta.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const respuesta = await portalService.createRespuestaCotizacion({
      ...parsed.data,
      comentario: parsed.data.comentario || undefined,
    });

    sendSuccess(res, respuesta, 'Respuesta registrada correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const listMensajes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const mensajes = await portalService.listMensajes();
    sendSuccess(res, mensajes);
  } catch (error) {
    next(error);
  }
};

export const createMensaje = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = mensajeSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del mensaje.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const mensaje = await portalService.createMensaje({
      id_solicitud: parsed.data.id_solicitud || null,
      id_admin: parsed.data.id_admin || null,
      id_usuario_cliente: parsed.data.id_usuario_cliente || null,
      contenido: parsed.data.contenido,
    });

    sendSuccess(res, mensaje, 'Mensaje enviado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const listEntregasInforme = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const entregas = await portalService.listEntregasInforme();
    sendSuccess(res, entregas);
  } catch (error) {
    next(error);
  }
};

export const createEntregaInforme = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = entregaInformeSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de entrega.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const entrega = await portalService.createEntregaInforme(parsed.data);
    sendSuccess(res, entrega, 'Entrega registrada correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const getResumen = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resumen = await portalService.getResumen();
    sendSuccess(res, resumen);
  } catch (error) {
    next(error);
  }
};
