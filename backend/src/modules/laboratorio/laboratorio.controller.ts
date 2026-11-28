import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import * as laboratorioService from './laboratorio.service';
import { sendError, sendSuccess } from '../../utils/response';

const parametroSchema = z.object({
  codigo: z.string().min(2, 'El código es obligatorio.'),
  nombre: z.string().min(2, 'El nombre es obligatorio.'),
  unidad: z.string().trim().optional().or(z.literal('')),
  metodo: z.string().trim().optional().or(z.literal('')),
  activo: z.boolean().optional(),
});

const muestraSchema = z.object({
  codigo: z.string().min(2, 'El código es obligatorio.'),
  id_orden_servicio: z.string().min(1, 'Debe seleccionar la orden de servicio.'),
  descripcion: z.string().trim().optional().or(z.literal('')),
  estado: z.string().optional(),
});

const analisisSchema = z.object({
  id_orden_servicio: z.string().min(1, 'Debe seleccionar la orden de servicio.'),
  id_muestra: z.string().min(1, 'Debe seleccionar la muestra.'),
  id_parametro: z.string().min(1, 'Debe seleccionar el parámetro.'),
  id_detalle_cotizacion: z.string().trim().optional().or(z.literal('')),
  estado: z.string().optional(),
  fecha_programada: z.string().optional().or(z.literal('')),
});

const informeSchema = z.object({
  codigo: z.string().min(2, 'El código es obligatorio.'),
  id_orden_servicio: z.string().min(1, 'Debe seleccionar la orden de servicio.'),
  estado: z.enum(['borrador', 'revision', 'aprobado', 'emitido']).optional(),
  id_admin_editor: z.string().min(1, 'Debe identificar al editor.'),
});
const nuevoInformeSchema = informeSchema.extend({ estado: z.literal('borrador').optional() });

const resultadoSchema = z.object({
  id_informe: z.string().min(1, 'Debe seleccionar el informe.'),
  id_muestra: z.string().min(1, 'Debe seleccionar la muestra.'),
  id_analisis_programado: z.string().min(1, 'Debe seleccionar el análisis.'),
  valor_resultado: z.string().trim().optional().or(z.literal('')),
  conforme: z.boolean().optional(),
  observaciones: z.string().trim().optional().or(z.literal('')),
});

const getIdParam = (req: Request): string => {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
};

export const listParametros = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parametros = await laboratorioService.listParametros();
    sendSuccess(res, parametros);
  } catch (error) {
    next(error);
  }
};

export const createParametro = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = parametroSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del parámetro analítico.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const parametro = await laboratorioService.createParametro({
      ...parsed.data,
      unidad: parsed.data.unidad || undefined,
      metodo: parsed.data.metodo || undefined,
    });

    sendSuccess(res, parametro, 'Parámetro creado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const updateParametro = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = parametroSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar parámetro.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const parametro = await laboratorioService.updateParametro(getIdParam(req), {
      ...parsed.data,
      unidad: parsed.data.unidad || undefined,
      metodo: parsed.data.metodo || undefined,
    });

    sendSuccess(res, parametro, 'Parámetro actualizado correctamente.');
  } catch (error) {
    next(error);
  }
};

export const deleteParametro = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parametro = await laboratorioService.deleteParametro(getIdParam(req));
    sendSuccess(res, parametro, 'Parámetro desactivado.');
  } catch (error) {
    next(error);
  }
};

export const listMuestras = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const muestras = await laboratorioService.listMuestras();
    sendSuccess(res, muestras);
  } catch (error) {
    next(error);
  }
};

export const createMuestra = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = muestraSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos de la muestra.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const muestra = await laboratorioService.createMuestra({
      ...parsed.data,
      descripcion: parsed.data.descripcion || undefined,
      estado: parsed.data.estado || 'recibida',
    });

    sendSuccess(res, muestra, 'Muestra registrada correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const updateMuestra = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = muestraSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar muestra.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const muestra = await laboratorioService.updateMuestra(getIdParam(req), {
      ...parsed.data,
      descripcion: parsed.data.descripcion || undefined,
      estado: parsed.data.estado || undefined,
    });

    sendSuccess(res, muestra, 'Muestra actualizada correctamente.');
  } catch (error) {
    next(error);
  }
};

export const listAnalisis = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const analisis = await laboratorioService.listAnalisis();
    sendSuccess(res, analisis);
  } catch (error) {
    next(error);
  }
};

export const createAnalisis = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = analisisSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del análisis programado.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const analisis = await laboratorioService.createAnalisis({
      ...parsed.data,
      id_detalle_cotizacion: parsed.data.id_detalle_cotizacion || null,
      estado: parsed.data.estado || 'pendiente',
      fecha_programada: parsed.data.fecha_programada || undefined,
    });

    sendSuccess(res, analisis, 'Análisis programado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const updateAnalisis = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = analisisSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar análisis.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const analisis = await laboratorioService.updateAnalisis(getIdParam(req), {
      ...parsed.data,
      id_detalle_cotizacion: parsed.data.id_detalle_cotizacion || null,
      estado: parsed.data.estado || undefined,
      fecha_programada: parsed.data.fecha_programada || undefined,
    });

    sendSuccess(res, analisis, 'Análisis actualizado correctamente.');
  } catch (error) {
    next(error);
  }
};

export const listInformes = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const informes = await laboratorioService.listInformes();
    sendSuccess(res, informes);
  } catch (error) {
    next(error);
  }
};

export const generateMissingApprovedReports = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = await laboratorioService.generateMissingApprovedReports();
    sendSuccess(res, result, 'Borradores de informes preparados correctamente.');
  } catch (error) {
    next(error);
  }
};

export const createInforme = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = nuevoInformeSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del informe.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const informe = await laboratorioService.createInforme({
      ...parsed.data,
      estado: parsed.data.estado || 'borrador',
    });

    sendSuccess(res, informe, 'Informe creado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const updateInforme = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = informeSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar informe.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const informe = await laboratorioService.updateInforme(
      getIdParam(req),
      { ...parsed.data, estado: parsed.data.estado || undefined },
      req.user!.sub
    );

    sendSuccess(res, informe, 'Informe actualizado correctamente.');
  } catch (error) {
    next(error);
  }
};

export const listResultados = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resultados = await laboratorioService.listResultados();
    sendSuccess(res, resultados);
  } catch (error) {
    next(error);
  }
};

export const getResumen = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resumen = await laboratorioService.getResumen();
    sendSuccess(res, resumen);
  } catch (error) {
    next(error);
  }
};

export const createResultadoInforme = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = resultadoSchema.safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos del resultado.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const resultado = await laboratorioService.createResultadoInforme({
      ...parsed.data,
      valor_resultado: parsed.data.valor_resultado || undefined,
      observaciones: parsed.data.observaciones || undefined,
      conforme: parsed.data.conforme,
    });

    sendSuccess(res, resultado, 'Resultado registrado correctamente.', 201);
  } catch (error) {
    next(error);
  }
};

export const updateResultadoInforme = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = resultadoSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      sendError(res, 'Datos inválidos para actualizar resultado.', 400, parsed.error.flatten().fieldErrors);
      return;
    }

    const resultado = await laboratorioService.updateResultado(getIdParam(req), {
      ...parsed.data,
      valor_resultado: parsed.data.valor_resultado || undefined,
      observaciones: parsed.data.observaciones || undefined,
      conforme: parsed.data.conforme,
    });

    sendSuccess(res, resultado, 'Resultado actualizado correctamente.');
  } catch (error) {
    next(error);
  }
};
