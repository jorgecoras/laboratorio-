import { Prisma } from '@prisma/client';
import prisma from '../../config/prisma';

export type ReporteGeneradoInput = {
  id_admin: string;
  tipo: string;
  parametros?: Record<string, unknown> | null;
  url_archivo?: string | null;
};

export type IndicadorHistoricoInput = {
  nombre: string;
  valor: number;
  periodo: string;
  fecha?: string | Date | null;
};

export type ConsultaGuardadaInput = {
  id_admin: string;
  nombre: string;
  query_json: Record<string, unknown>;
};

export const listReportesGenerados = async () =>
  prisma.reportes_ReporteGenerado.findMany({
    include: { admin: { select: { id_admin: true, correo: true } } },
    orderBy: { creado_en: 'desc' },
  });

export const createReporteGenerado = async (data: ReporteGeneradoInput) =>
  prisma.reportes_ReporteGenerado.create({
    data: {
      id_admin: data.id_admin,
      tipo: data.tipo,
      parametros: data.parametros === undefined ? undefined : (data.parametros as Prisma.InputJsonValue),
      url_archivo: data.url_archivo ?? null,
    },
    include: { admin: { select: { id_admin: true, correo: true } } },
  });

export const listIndicadoresHistoricos = async () =>
  prisma.reportes_IndicadorHistorico.findMany({
    orderBy: { fecha: 'desc' },
  });

export const createIndicadorHistorico = async (data: IndicadorHistoricoInput) =>
  prisma.reportes_IndicadorHistorico.create({
    data: {
      nombre: data.nombre,
      valor: data.valor,
      periodo: data.periodo,
      fecha: data.fecha ? new Date(data.fecha) : undefined,
    },
  });

export const listConsultasGuardadas = async () =>
  prisma.reportes_ConsultaGuardada.findMany({
    include: { admin: { select: { id_admin: true, correo: true } } },
    orderBy: { creado_en: 'desc' },
  });

export const createConsultaGuardada = async (data: ConsultaGuardadaInput) =>
  prisma.reportes_ConsultaGuardada.create({
    data: {
      id_admin: data.id_admin,
      nombre: data.nombre,
      query_json: data.query_json as Prisma.InputJsonValue,
    },
    include: { admin: { select: { id_admin: true, correo: true } } },
  });

export const getResumen = async () => {
  const [reportes, indicadores, consultas] = await Promise.all([
    prisma.reportes_ReporteGenerado.count(),
    prisma.reportes_IndicadorHistorico.count(),
    prisma.reportes_ConsultaGuardada.count(),
  ]);

  return {
    reportes,
    indicadores,
    consultas,
    total: reportes + indicadores + consultas,
  };
};
