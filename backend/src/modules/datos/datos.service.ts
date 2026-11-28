import { Prisma } from '@prisma/client';
import prisma from '../../config/prisma';

export type FuenteRecopilacionInput = {
  nombre: string;
  tipo?: string | null;
  descripcion?: string | null;
};

export type LoteRecopilacionInput = {
  id_fuente: string;
  estado?: string;
  id_admin: string;
};

export type RegistroRecopiladoInput = {
  id_lote_captura: string;
  id_origen?: string | null;
  datos_raw?: Record<string, unknown> | null;
  procesado?: boolean;
};

export type DocumentoCotizacionHistoricaInput = {
  id_cotizacion?: string | null;
  id_version?: string | null;
  id_proveedor?: string | null;
  id_cliente?: string | null;
  revisado_por?: string | null;
  url_archivo?: string | null;
  descripcion?: string | null;
};

export const listFuentesRecopilacion = async () =>
  prisma.datos_FuenteRecopilacion.findMany({
    orderBy: { creado_en: 'desc' },
  });

export const createFuenteRecopilacion = async (data: FuenteRecopilacionInput) =>
  prisma.datos_FuenteRecopilacion.create({
    data: {
      nombre: data.nombre,
      tipo: data.tipo ?? null,
      descripcion: data.descripcion ?? null,
    },
  });

export const listLotesRecopilacion = async () =>
  prisma.datos_LoteRecopilacion.findMany({
    include: {
      fuente: true,
      admin: { select: { id_admin: true, correo: true } },
    },
    orderBy: { creado_en: 'desc' },
  });

export const createLoteRecopilacion = async (data: LoteRecopilacionInput) =>
  prisma.datos_LoteRecopilacion.create({
    data: {
      id_fuente: data.id_fuente,
      estado: data.estado ?? 'en_proceso',
      id_admin: data.id_admin,
    },
    include: {
      fuente: true,
      admin: { select: { id_admin: true, correo: true } },
    },
  });

export const listRegistrosRecopilados = async () =>
  prisma.datos_RegistroRecopilado.findMany({
    include: { lote_captura: true },
    orderBy: { creado_en: 'desc' },
  });

export const createRegistroRecopilado = async (data: RegistroRecopiladoInput) =>
  prisma.datos_RegistroRecopilado.create({
    data: {
      id_lote_captura: data.id_lote_captura,
      id_origen: data.id_origen ?? null,
      datos_raw: data.datos_raw === undefined ? undefined : (data.datos_raw as Prisma.InputJsonValue),
      procesado: data.procesado ?? false,
    },
    include: { lote_captura: true },
  });

export const listDocumentosHistoricos = async () =>
  prisma.datos_DocumentoCotizacionHistorica.findMany({
    include: {
      cotizacion: true,
      version: true,
      proveedor: true,
      cliente: true,
      admin_revisor: { select: { id_admin: true, correo: true } },
    },
    orderBy: { creado_en: 'desc' },
  });

export const createDocumentoHistorico = async (data: DocumentoCotizacionHistoricaInput) =>
  prisma.datos_DocumentoCotizacionHistorica.create({
    data: {
      id_cotizacion: data.id_cotizacion ?? null,
      id_version: data.id_version ?? null,
      id_proveedor: data.id_proveedor ?? null,
      id_cliente: data.id_cliente ?? null,
      revisado_por: data.revisado_por ?? null,
      url_archivo: data.url_archivo ?? null,
      descripcion: data.descripcion ?? null,
    },
    include: {
      cotizacion: true,
      version: true,
      proveedor: true,
      cliente: true,
      admin_revisor: { select: { id_admin: true, correo: true } },
    },
  });

export const getResumen = async () => {
  const [fuentes, lotes, registros, documentos] = await Promise.all([
    prisma.datos_FuenteRecopilacion.count(),
    prisma.datos_LoteRecopilacion.count(),
    prisma.datos_RegistroRecopilado.count(),
    prisma.datos_DocumentoCotizacionHistorica.count(),
  ]);

  return {
    fuentes,
    lotes,
    registros,
    documentos,
    total: fuentes + lotes + registros + documentos,
  };
};
