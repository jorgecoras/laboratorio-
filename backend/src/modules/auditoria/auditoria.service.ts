import { Prisma } from '@prisma/client';
import prisma from '../../config/prisma';

export type AuditoriaEventInput = {
  id_registro?: string | null;
  id_admin?: string | null;
  tabla?: string | null;
  accion: string;
  datos_antes?: Record<string, unknown> | null;
  datos_despues?: Record<string, unknown> | null;
  ip?: string | null;
};

export const listEventos = async () =>
  prisma.auditoria_Evento.findMany({
    include: { admin: { select: { id_admin: true, correo: true } } },
    orderBy: { creado_en: 'desc' },
  });

export const createEvento = async (data: AuditoriaEventInput) =>
  prisma.auditoria_Evento.create({
    data: {
      id_registro: data.id_registro ?? null,
      id_admin: data.id_admin ?? null,
      tabla: data.tabla ?? null,
      accion: data.accion,
      datos_antes: data.datos_antes === undefined ? undefined : (data.datos_antes as Prisma.InputJsonValue),
      datos_despues: data.datos_despues === undefined ? undefined : (data.datos_despues as Prisma.InputJsonValue),
      ip: data.ip ?? null,
    },
    include: { admin: { select: { id_admin: true, correo: true } } },
  });

export const getResumen = async () => {
  const [totalEventos, ultimosEventos] = await Promise.all([
    prisma.auditoria_Evento.count(),
    prisma.auditoria_Evento.findMany({
      take: 5,
      orderBy: { creado_en: 'desc' },
      include: { admin: { select: { id_admin: true, correo: true } } },
    }),
  ]);

  return {
    totalEventos,
    accionesRecientes: ultimosEventos.map((evento) => ({
      id_evento: evento.id_evento,
      accion: evento.accion,
      tabla: evento.tabla,
      correo_admin: evento.admin?.correo ?? null,
      creado_en: evento.creado_en,
    })),
  };
};
