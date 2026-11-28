import prisma from '../../config/prisma';

export type OrdenServicioCreateInput = {
  codigo: string;
  id_version_cotizacion: string;
  estado?: string;
  fecha_inicio?: string | Date | null;
  fecha_fin_estimada?: string | Date | null;
  fecha_fin_real?: string | Date | null;
};

export type CostoRealInput = {
  id_orden_servicio: string;
  concepto: string;
  monto: number;
  fecha?: string | Date | null;
};

export const listOrdenesServicio = async () =>
  prisma.operacion_OrdenServicio.findMany({
    include: {
      version_cotizacion: true,
      costos_reales: true,
      muestras: true,
      informes: true,
    },
    orderBy: { creado_en: 'desc' },
  });

export const createOrdenServicio = async (data: OrdenServicioCreateInput) =>
  prisma.operacion_OrdenServicio.create({
    data: {
      codigo: data.codigo.trim(),
      id_version_cotizacion: data.id_version_cotizacion,
      estado: data.estado ?? 'programada',
      fecha_inicio: data.fecha_inicio ? new Date(data.fecha_inicio) : null,
      fecha_fin_estimada: data.fecha_fin_estimada ? new Date(data.fecha_fin_estimada) : null,
      fecha_fin_real: data.fecha_fin_real ? new Date(data.fecha_fin_real) : null,
    },
    include: { version_cotizacion: true, costos_reales: true, muestras: true, informes: true },
  });

export const updateOrdenServicio = async (id_orden_servicio: string, data: Partial<OrdenServicioCreateInput>) =>
  prisma.operacion_OrdenServicio.update({
    where: { id_orden_servicio },
    data: {
      ...(data.codigo !== undefined && { codigo: data.codigo.trim() }),
      ...(data.id_version_cotizacion !== undefined && { id_version_cotizacion: data.id_version_cotizacion }),
      ...(data.estado !== undefined && { estado: data.estado }),
      ...(data.fecha_inicio !== undefined && { fecha_inicio: data.fecha_inicio ? new Date(data.fecha_inicio) : null }),
      ...(data.fecha_fin_estimada !== undefined && { fecha_fin_estimada: data.fecha_fin_estimada ? new Date(data.fecha_fin_estimada) : null }),
      ...(data.fecha_fin_real !== undefined && { fecha_fin_real: data.fecha_fin_real ? new Date(data.fecha_fin_real) : null }),
    },
    include: { version_cotizacion: true, costos_reales: true, muestras: true, informes: true },
  });

export const deleteOrdenServicio = async (id_orden_servicio: string) =>
  prisma.operacion_OrdenServicio.update({
    where: { id_orden_servicio },
    data: { estado: 'cancelada' },
  });

export const listCostosReales = async (id_orden_servicio: string) =>
  prisma.operacion_CostoRealOrden.findMany({
    where: { id_orden_servicio },
    orderBy: { fecha: 'desc' },
  });

export const createCostoReal = async (data: CostoRealInput) =>
  prisma.operacion_CostoRealOrden.create({
    data: {
      id_orden_servicio: data.id_orden_servicio,
      concepto: data.concepto.trim(),
      monto: Number(data.monto),
      fecha: data.fecha ? new Date(data.fecha) : new Date(),
    },
    include: { orden_servicio: true },
  });

export const getResumen = async () => {
  const [ordenes, costos] = await Promise.all([
    prisma.operacion_OrdenServicio.count(),
    prisma.operacion_CostoRealOrden.aggregate({
      _sum: { monto: true },
    }),
  ]);

  return {
    total: ordenes,
    ordenes,
    costos: Number(costos._sum.monto ?? 0),
  };
};
