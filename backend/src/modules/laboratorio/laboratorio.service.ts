import { randomUUID } from 'node:crypto';
import prisma from '../../config/prisma';
import { sendInformeEmitidoEmail } from '../../utils/mailer';
import logger from '../../utils/logger';

export type ParametroAnaliticoInput = {
  codigo: string;
  nombre: string;
  unidad?: string | null;
  metodo?: string | null;
  activo?: boolean;
};

export type MuestraInput = {
  codigo: string;
  id_orden_servicio: string;
  descripcion?: string | null;
  estado?: string;
};

export type AnalisisProgramadoInput = {
  id_orden_servicio: string;
  id_muestra: string;
  id_parametro: string;
  id_detalle_cotizacion?: string | null;
  estado?: string;
  fecha_programada?: string | Date | null;
};

export type InformeInput = {
  codigo: string;
  id_orden_servicio: string;
  estado?: string;
  id_admin_editor: string;
};

export type ResultadoInformeInput = {
  id_informe: string;
  id_muestra: string;
  id_analisis_programado: string;
  valor_resultado?: string | null;
  conforme?: boolean | null;
  observaciones?: string | null;
};

const normalizeText = (value?: string | null) => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const listParametros = async () =>
  prisma.laboratorio_ParametroAnalitico.findMany({
    orderBy: { creado_en: 'desc' },
  });

export const createParametro = async (data: ParametroAnaliticoInput) =>
  prisma.laboratorio_ParametroAnalitico.create({
    data: {
      codigo: data.codigo.trim(),
      nombre: data.nombre.trim(),
      unidad: normalizeText(data.unidad),
      metodo: normalizeText(data.metodo),
      activo: data.activo ?? true,
    },
  });

export const updateParametro = async (id_parametro: string, data: Partial<ParametroAnaliticoInput>) =>
  prisma.laboratorio_ParametroAnalitico.update({
    where: { id_parametro },
    data: {
      ...(data.codigo !== undefined && { codigo: data.codigo.trim() }),
      ...(data.nombre !== undefined && { nombre: data.nombre.trim() }),
      ...(data.unidad !== undefined && { unidad: normalizeText(data.unidad) }),
      ...(data.metodo !== undefined && { metodo: normalizeText(data.metodo) }),
      ...(data.activo !== undefined && { activo: data.activo }),
    },
  });

export const deleteParametro = async (id_parametro: string) =>
  prisma.laboratorio_ParametroAnalitico.update({
    where: { id_parametro },
    data: { activo: false },
  });

export const listMuestras = async () =>
  prisma.laboratorio_Muestra.findMany({
    include: { orden_servicio: true },
    orderBy: { fecha_recepcion: 'desc' },
  });

export const createMuestra = async (data: MuestraInput) =>
  prisma.laboratorio_Muestra.create({
    data: {
      codigo: data.codigo.trim(),
      id_orden_servicio: data.id_orden_servicio,
      descripcion: normalizeText(data.descripcion),
      estado: data.estado ?? 'recibida',
    },
    include: { orden_servicio: true },
  });

export const updateMuestra = async (id_muestra: string, data: Partial<MuestraInput>) =>
  prisma.laboratorio_Muestra.update({
    where: { id_muestra },
    data: {
      ...(data.codigo !== undefined && { codigo: data.codigo.trim() }),
      ...(data.id_orden_servicio !== undefined && { id_orden_servicio: data.id_orden_servicio }),
      ...(data.descripcion !== undefined && { descripcion: normalizeText(data.descripcion) }),
      ...(data.estado !== undefined && { estado: data.estado }),
    },
    include: { orden_servicio: true },
  });

export const listAnalisis = async () =>
  prisma.laboratorio_AnalisisProgramado.findMany({
    include: { muestra: true, parametro: true, orden_servicio: true },
    orderBy: { fecha_programada: 'desc' },
  });

export const createAnalisis = async (data: AnalisisProgramadoInput) =>
  prisma.laboratorio_AnalisisProgramado.create({
    data: {
      id_orden_servicio: data.id_orden_servicio,
      id_muestra: data.id_muestra,
      id_parametro: data.id_parametro,
      id_detalle_cotizacion: data.id_detalle_cotizacion ?? null,
      estado: data.estado ?? 'pendiente',
      fecha_programada: data.fecha_programada ? new Date(data.fecha_programada) : null,
    },
    include: { muestra: true, parametro: true, orden_servicio: true },
  });

export const updateAnalisis = async (id_analisis: string, data: Partial<AnalisisProgramadoInput>) =>
  prisma.laboratorio_AnalisisProgramado.update({
    where: { id_analisis },
    data: {
      ...(data.id_orden_servicio !== undefined && { id_orden_servicio: data.id_orden_servicio }),
      ...(data.id_muestra !== undefined && { id_muestra: data.id_muestra }),
      ...(data.id_parametro !== undefined && { id_parametro: data.id_parametro }),
      ...(data.id_detalle_cotizacion !== undefined && { id_detalle_cotizacion: data.id_detalle_cotizacion ?? null }),
      ...(data.estado !== undefined && { estado: data.estado }),
      ...(data.fecha_programada !== undefined && {
        fecha_programada: data.fecha_programada ? new Date(data.fecha_programada) : null,
      }),
    },
    include: { muestra: true, parametro: true, orden_servicio: true },
  });

export const listInformes = async () =>
  prisma.laboratorio_Informe.findMany({
    include: {
      orden_servicio: {
        include: {
          version_cotizacion: {
            include: {
              cotizacion: { include: { cliente: true, solicitud: true } },
              detalles: { include: { servicio: true } },
              cargos_adicionales: true,
              predicciones_ml: { include: { modelo: true } },
            },
          },
        },
      },
      admin_editor: { select: { id_admin: true, correo: true } },
      resultados: {
        include: {
          muestra: true,
          analisis_programado: { include: { parametro: true } },
        },
      },
    },
    orderBy: { creado_en: 'desc' },
  });

export const generateMissingApprovedReports = async () => {
  const ordenesAprobadas = await prisma.operacion_OrdenServicio.findMany({
    where: { version_cotizacion: { cotizacion: { estado: 'aprobada' } } },
    select: {
      id_orden_servicio: true,
      version_cotizacion: {
        select: { cotizacion: { select: { id_admin_creador: true } } },
      },
    },
  });

  return prisma.$transaction(async (transaction) => {
    let created = 0;
    for (const orden of ordenesAprobadas) {
      const informeExistente = await transaction.laboratorio_Informe.findFirst({
        where: { id_orden_servicio: orden.id_orden_servicio },
        select: { id_informe: true },
      });
      if (informeExistente) continue;

      const codigo = `INF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomUUID()
        .slice(0, 8)
        .toUpperCase()}`;
      await transaction.laboratorio_Informe.create({
        data: {
          codigo,
          id_orden_servicio: orden.id_orden_servicio,
          id_admin_editor: orden.version_cotizacion.cotizacion.id_admin_creador,
          estado: 'borrador',
        },
      });
      created += 1;
    }

    return { created };
  });
};

export const createInforme = async (data: InformeInput) =>
  prisma.laboratorio_Informe.create({
    data: {
      codigo: data.codigo.trim(),
      id_orden_servicio: data.id_orden_servicio,
      estado: 'borrador',
      id_admin_editor: data.id_admin_editor,
    },
    include: {
      orden_servicio: true,
      admin_editor: { select: { id_admin: true, correo: true } },
      resultados: { include: { muestra: true, analisis_programado: true } },
    },
  });

export const updateInforme = async (
  id_informe: string,
  data: Partial<InformeInput>,
  id_admin_emisor: string
) => {
  const notificacion: {
    cliente: { correo: string; razon_social: string } | null;
    codigoInforme: string | null;
  } = { cliente: null, codigoInforme: null };

  const informe = await prisma.$transaction(async (transaction) => {
    const informeActual = await transaction.laboratorio_Informe.findUnique({
      where: { id_informe },
      include: {
        orden_servicio: {
          select: {
            version_cotizacion: {
              select: {
                cotizacion: {
                  select: {
                    id_cliente: true,
                    cliente: { select: { razon_social: true, correo: true } },
                  },
                },
              },
            },
          },
        },
      },
    });
    if (!informeActual) {
      throw Object.assign(new Error('El informe no existe.'), { statusCode: 404 });
    }
    if (informeActual.estado === 'emitido') {
      throw Object.assign(new Error('El informe ya fue emitido y no puede modificarse.'), { statusCode: 409 });
    }
    if (
      data.id_orden_servicio &&
      data.id_orden_servicio !== informeActual.id_orden_servicio &&
      informeActual.estado !== 'borrador'
    ) {
      throw Object.assign(new Error('No se puede cambiar la orden después de iniciar la revisión del informe.'), {
        statusCode: 409,
      });
    }

    const estadosSiguientes: Record<string, string[]> = {
      borrador: ['revision', 'emitido'],
      revision: ['borrador', 'aprobado', 'emitido'],
      aprobado: ['revision', 'emitido'],
    };
    if (
      data.estado &&
      data.estado !== informeActual.estado &&
      !estadosSiguientes[informeActual.estado]?.includes(data.estado)
    ) {
      throw Object.assign(new Error('El cambio de estado del informe no es válido.'), { statusCode: 409 });
    }

    const emitir = data.estado === 'emitido';

    const informe = await transaction.laboratorio_Informe.update({
      where: { id_informe },
      data: {
        ...(data.codigo !== undefined && { codigo: data.codigo.trim() }),
        ...(data.id_orden_servicio !== undefined && { id_orden_servicio: data.id_orden_servicio }),
        ...(data.estado !== undefined && { estado: data.estado }),
        ...((data.estado === 'aprobado' || data.estado === 'emitido') && {
          id_admin_editor: id_admin_emisor,
        }),
        ...(data.id_admin_editor !== undefined && { id_admin_editor: data.id_admin_editor }),
      },
      include: {
        orden_servicio: true,
        admin_editor: { select: { id_admin: true, correo: true } },
        resultados: { include: { muestra: true, analisis_programado: true } },
      },
    });

    if (emitir) {
      const entregaExistente = await transaction.portal_EntregaInforme.findFirst({
        where: { id_informe },
        select: { id_entrega: true },
      });
      if (!entregaExistente) {
        await transaction.portal_EntregaInforme.create({
          data: {
            id_informe,
            id_cliente: informeActual.orden_servicio.version_cotizacion.cotizacion.id_cliente,
            id_admin: id_admin_emisor,
          },
        });
      }
      const cliente = informeActual.orden_servicio.version_cotizacion.cotizacion.cliente;
      if (cliente?.correo) {
        notificacion.cliente = { correo: cliente.correo, razon_social: cliente.razon_social };
        notificacion.codigoInforme = informe.codigo;
      }
    }

    return informe;
  });

  if (notificacion.cliente && notificacion.codigoInforme) {
    try {
      await sendInformeEmitidoEmail({
        destinatario: notificacion.cliente.correo,
        clienteNombre: notificacion.cliente.razon_social,
        codigoInforme: notificacion.codigoInforme,
      });
    } catch (mailError) {
      logger.error('[MAIL] No se pudo enviar el correo de informe emitido:', mailError);
    }
  }

  return informe;
};

export const listResultados = async () =>
  prisma.laboratorio_ResultadoInforme.findMany({
    include: {
      informe: true,
      muestra: true,
      analisis_programado: { include: { parametro: true } },
    },
    orderBy: { creado_en: 'desc' },
  });

export const updateResultado = async (id_resultado: string, data: Partial<ResultadoInformeInput>) =>
  prisma.$transaction(async (transaction) => {
    const resultadoActual = await transaction.laboratorio_ResultadoInforme.findUnique({
      where: { id_resultado },
      include: { informe: { select: { id_informe: true, estado: true } } },
    });
    if (!resultadoActual) {
      throw Object.assign(new Error('El resultado no existe.'), { statusCode: 404 });
    }
    if (resultadoActual.informe.estado === 'emitido') {
      throw Object.assign(new Error('No se pueden cambiar resultados de un informe emitido.'), { statusCode: 409 });
    }
    if (
      (data.id_informe && data.id_informe !== resultadoActual.id_informe) ||
      (data.id_muestra && data.id_muestra !== resultadoActual.id_muestra) ||
      (data.id_analisis_programado && data.id_analisis_programado !== resultadoActual.id_analisis_programado)
    ) {
      throw Object.assign(new Error('No se puede cambiar el informe, la muestra o el análisis de un resultado existente.'), {
        statusCode: 400,
      });
    }

    const resultado = await transaction.laboratorio_ResultadoInforme.update({
      where: { id_resultado },
      data: {
        ...(data.valor_resultado !== undefined && { valor_resultado: data.valor_resultado ?? null }),
        ...(data.conforme !== undefined && { conforme: data.conforme ?? null }),
        ...(data.observaciones !== undefined && { observaciones: normalizeText(data.observaciones) }),
      },
      include: { informe: true, muestra: true, analisis_programado: true },
    });
    if (resultadoActual.informe.estado === 'aprobado') {
      await transaction.laboratorio_Informe.update({
        where: { id_informe: resultadoActual.informe.id_informe },
        data: { estado: 'revision' },
      });
    }
    return resultado;
  });

export const getResumen = async () => {
  const [parametros, muestras, analisis, informes, resultados] = await Promise.all([
    prisma.laboratorio_ParametroAnalitico.count(),
    prisma.laboratorio_Muestra.count(),
    prisma.laboratorio_AnalisisProgramado.count(),
    prisma.laboratorio_Informe.count(),
    prisma.laboratorio_ResultadoInforme.count(),
  ]);

  return {
    parametros,
    muestras,
    analisis,
    informes,
    resultados,
    total_registros: parametros + muestras + analisis + informes + resultados,
  };
};

export const createResultadoInforme = async (data: ResultadoInformeInput) =>
  prisma.$transaction(async (transaction) => {
    const informe = await transaction.laboratorio_Informe.findUnique({
      where: { id_informe: data.id_informe },
      select: { id_informe: true, id_orden_servicio: true, estado: true },
    });
    if (!informe) {
      throw Object.assign(new Error('El informe no existe.'), { statusCode: 404 });
    }
    if (informe.estado === 'emitido') {
      throw Object.assign(new Error('No se pueden cambiar resultados de un informe emitido.'), { statusCode: 409 });
    }

    const analisis = await transaction.laboratorio_AnalisisProgramado.findFirst({
      where: {
        id_analisis: data.id_analisis_programado,
        id_orden_servicio: informe.id_orden_servicio,
        id_muestra: data.id_muestra,
      },
      select: { id_analisis: true },
    });
    if (!analisis) {
      throw Object.assign(new Error('El análisis y la muestra no corresponden al informe seleccionado.'), { statusCode: 400 });
    }
    const resultadoExistente = await transaction.laboratorio_ResultadoInforme.findFirst({
      where: { id_informe: data.id_informe, id_analisis_programado: data.id_analisis_programado },
      select: { id_resultado: true },
    });
    if (resultadoExistente) {
      throw Object.assign(new Error('Este análisis ya tiene resultado; usa Ajustar para modificarlo.'), { statusCode: 409 });
    }

    const resultado = await transaction.laboratorio_ResultadoInforme.create({
      data: {
        id_informe: data.id_informe,
        id_muestra: data.id_muestra,
        id_analisis_programado: data.id_analisis_programado,
        valor_resultado: data.valor_resultado ?? null,
        conforme: data.conforme ?? null,
        observaciones: normalizeText(data.observaciones),
      },
      include: { informe: true, muestra: true, analisis_programado: true },
    });
    if (informe.estado === 'aprobado') {
      await transaction.laboratorio_Informe.update({
        where: { id_informe: informe.id_informe },
        data: { estado: 'revision' },
      });
    }
    return resultado;
  });
