import prisma from '../../config/prisma';
import { randomUUID } from 'node:crypto';
import {
  dispararPrediccionMLPublic,
  obtenerUltimosPreciosHistoricos,
} from '../comercial/comercial.service';
import logger from '../../utils/logger';

export type EnvioCotizacionInput = {
  id_version: string;
  id_cliente: string;
  id_admin: string;
  estado?: string;
};

export type RespuestaCotizacionInput = {
  id_envio: string;
  id_usuario_cliente: string;
  decision: 'aprobada' | 'rechazada';
  comentario?: string | null;
};

export type MensajePortalInput = {
  id_solicitud?: string | null;
  id_admin?: string | null;
  id_usuario_cliente?: string | null;
  contenido: string;
};

export type EntregaInformeInput = {
  id_informe: string;
  id_cliente: string;
  id_admin: string;
};

export type ClientRequestStatus = 'pendiente' | 'en_proceso' | 'cotizada' | 'cancelada' | 'error_borrador';

export type ClientRequestQuoteInput = {
  detalles: Array<{ id_servicio: string; cantidad: number; precio_unit: number }>;
  notas?: string;
  plazo_dias: number;
  condiciones?: string;
};

export type ClientRequestedServiceInput = {
  id_servicio: string;
  cantidad: number;
};

export const getClientServiceCatalog = async () =>
  prisma.comercial_TipoServicio.findMany({
    where: {
      activo: true,
      servicios: { some: { activo: true } },
    },
    orderBy: { nombre: 'asc' },
    select: {
      id_tipo_servicio: true,
      nombre: true,
      descripcion: true,
      servicios: {
        where: { activo: true },
        orderBy: { nombre: 'asc' },
        select: {
          id_servicio: true,
          codigo: true,
          nombre: true,
          descripcion: true,
        },
      },
    },
  });

export const getClientPortal = async (id_cliente: string, id_usuario_cliente: string) => {
  const [cliente, solicitudes, cotizaciones, mensajes, entregas] = await Promise.all([
    prisma.comercial_Cliente.findUnique({
      where: { id_cliente },
      select: { id_cliente: true, razon_social: true, correo: true },
    }),
    prisma.comercial_SolicitudCotizacion.findMany({
      where: { id_cliente },
      orderBy: { creado_en: 'desc' },
    }),
    prisma.portal_EnvioCotizacion.findMany({
      where: { id_cliente },
      include: {
        version: {
          include: {
            cotizacion: { select: { codigo: true } },
            detalles: {
              include: {
                servicio: {
                  select: {
                    codigo: true,
                    nombre: true,
                    descripcion: true,
                    tipo_servicio: { select: { nombre: true } },
                  },
                },
              },
            },
            cargos_adicionales: true,
            condiciones: true,
            entregables: true,
          },
        },
        respuestas: {
          where: { id_usuario_cliente },
          orderBy: { respondido_en: 'desc' },
        },
      },
      orderBy: { enviado_en: 'desc' },
    }),
    prisma.portal_Mensaje.findMany({
      where: { id_solicitud: { not: null }, solicitud: { id_cliente } },
      include: {
        admin: { select: { correo: true } },
        usuario_cliente: { select: { correo: true } },
      },
      orderBy: { creado_en: 'asc' },
    }),
    prisma.portal_EntregaInforme.findMany({
      where: { id_cliente },
      include: {
        informe: {
          include: {
            resultados: { include: { muestra: true, analisis_programado: { include: { parametro: true } } } },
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
          },
        },
      },
      orderBy: { entregado_en: 'desc' },
    }),
  ]);

  if (!cliente) throw Object.assign(new Error('Cliente no encontrado.'), { statusCode: 404 });
  return { cliente, solicitudes, cotizaciones, mensajes, entregas };
};

export const createClientRequest = async (
  id_cliente: string,
  descripcion: string,
  requestedServices: ClientRequestedServiceInput[]
) => {
  const serviceIds = [...new Set(requestedServices.map((service) => service.id_servicio))];
  if (serviceIds.length !== requestedServices.length) {
    throw Object.assign(new Error('No repitas un servicio en la solicitud.'), { statusCode: 400 });
  }
  const services = serviceIds.length
    ? await prisma.comercial_Servicio.findMany({
      where: { id_servicio: { in: serviceIds }, activo: true },
      select: { id_servicio: true, codigo: true, nombre: true },
    })
    : [];
  if (services.length !== serviceIds.length) {
    throw Object.assign(new Error('Uno o más servicios ya no están disponibles.'), { statusCode: 400 });
  }

  const serviceLines = requestedServices.map((requested) => {
    const service = services.find((item) => item.id_servicio === requested.id_servicio);
    if (!service) {
      throw Object.assign(new Error('Uno o más servicios ya no están disponibles.'), { statusCode: 400 });
    }
    return `- ${service.codigo} ${service.nombre} × ${requested.cantidad}`;
  });
  const descriptionParts = [
    descripcion.trim(),
    serviceLines.length > 0 ? `Servicios seleccionados del catálogo:\n${serviceLines.join('\n')}` : '',
  ].filter(Boolean);
  const fullDescription = descriptionParts.join('\n\n');

  // 1. Crear la solicitud
  const solicitud = await prisma.comercial_SolicitudCotizacion.create({
    data: { id_cliente, descripcion: fullDescription, estado: 'pendiente' },
  });

  // 2. Generar borrador automático en background
  setImmediate(() =>
    generarBorradorAutomatico(solicitud.id_solicitud, id_cliente, fullDescription, requestedServices)
  );

  return solicitud;
};

// ─── Borrador automático con precio ML ────────────────────────────────────────

const normalizeServiceText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const isExplicitlyMentioned = (request: string, value: string): boolean => {
  const normalizedValue = normalizeServiceText(value);
  return normalizedValue.length > 0 && ` ${request} `.includes(` ${normalizedValue} `);
};

type Matriz = 'agua' | 'suelo' | 'aire';

const MATRIZ_PATTERNS: Record<Matriz, RegExp> = {
  agua: /agua|subterr[aá]ne|residual|potable|efluente|r[ií]o|laguna|marino/,
  suelo: /suelo|sedimento|calicata|terreno|agr[ií]cola/,
  aire: /aire|atmosf[eé]ric|emisi[oó]n|ruido|particulado|pm ?10|pm ?2[.,]5/,
};

const SERVICE_STOPWORDS = new Set([
  'analisis', 'de', 'del', 'la', 'las', 'el', 'los', 'en', 'y', 'para', 'por',
  'servicio', 'servicios', 'muestra', 'muestras', 'punto', 'puntos', 'estacion',
  'estaciones', 'parametro', 'parametros', 'determinacion', 'evaluacion', 'estudio',
  'completo', 'completa', 'laboratorio', 'agua', 'suelo', 'suelos', 'aire',
  'sedimento', 'sedimentos', 'calicata', 'calicatas',
]);

const serviceTerms = (value: string): string[] =>
  normalizeServiceText(value)
    .split(' ')
    .filter((term) => term.length >= 3 && !SERVICE_STOPWORDS.has(term));

const detectarMatrices = (texto: string): Set<Matriz> => {
  const textoSinFrasesSuelo = texto.replace(
    /retenci[oó]n de agua|contenido de (?:agua|humedad)|capacidad de retenci[oó]n(?: de agua)?|ph en agua/g,
    ' '
  );
  const matrices = new Set<Matriz>();
  for (const matriz of Object.keys(MATRIZ_PATTERNS) as Matriz[]) {
    if (MATRIZ_PATTERNS[matriz].test(matriz === 'agua' ? textoSinFrasesSuelo : texto)) {
      matrices.add(matriz);
    }
  }
  return matrices;
};

type ServicioCatalogo = {
  id_servicio: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  tipo_servicio: { nombre: string };
};

const matrizDeServicio = (servicio: ServicioCatalogo): Matriz | null => {
  const tipo = normalizeServiceText(servicio.tipo_servicio.nombre);
  if (tipo.includes('suelo')) return 'suelo';
  if (tipo.includes('aire')) return 'aire';
  if (tipo.includes('agua')) return 'agua';
  const detalle = normalizeServiceText(`${servicio.nombre} ${servicio.descripcion ?? ''}`);
  if (detalle.includes('suelo') || detalle.includes('sedimento') || detalle.includes('calicata')) return 'suelo';
  if (detalle.includes('aire') || detalle.includes('emision') || detalle.includes('ruido')) return 'aire';
  if (detalle.includes('agua')) return 'agua';
  return null;
};

const puntuarServicio = (terminosTexto: Set<string>, servicio: ServicioCatalogo): number =>
  [...new Set(serviceTerms(`${servicio.nombre} ${servicio.descripcion ?? ''}`))]
    .reduce((total, term) => total + (terminosTexto.has(term) ? 1 : 0), 0);

const deduplicarPorNombre = (
  servicios: ServicioCatalogo[],
  preciosHistoricos: Map<string, { fecha: Date }>
): ServicioCatalogo[] => {
  const porNombre = new Map<string, ServicioCatalogo>();
  for (const servicio of servicios) {
    const clave = normalizeServiceText(servicio.nombre);
    const actual = porNombre.get(clave);
    if (!actual || (preciosHistoricos.has(servicio.id_servicio) && !preciosHistoricos.has(actual.id_servicio))) {
      porNombre.set(clave, servicio);
    }
  }
  return [...porNombre.values()];
};

const seleccionarServiciosPorDescripcion = (
  descripcion: string,
  servicios: ServicioCatalogo[],
  preciosHistoricos: Map<string, { fecha: Date }>
): ServicioCatalogo[] => {
  const terminosTexto = new Set(serviceTerms(descripcion));
  const matrices = detectarMatrices(descripcion.toLowerCase());

  if (matrices.size > 0) {
    const serviciosDeMatriz = servicios.filter((servicio) => {
      const matriz = matrizDeServicio(servicio);
      return matriz !== null && matrices.has(matriz);
    });
    const puntuados = serviciosDeMatriz
      .map((servicio) => ({ servicio, puntaje: puntuarServicio(terminosTexto, servicio) }))
      .sort((a, b) =>
        b.puntaje - a.puntaje ||
        Number(preciosHistoricos.has(b.servicio.id_servicio)) - Number(preciosHistoricos.has(a.servicio.id_servicio))
      );
    if (puntuados.some((item) => item.puntaje > 0)) {
      return deduplicarPorNombre(
        puntuados.filter((item) => item.puntaje > 0).map((item) => item.servicio),
        preciosHistoricos
      );
    }
    const primeroPorMatriz = new Map<Matriz, ServicioCatalogo>();
    for (const servicio of serviciosDeMatriz) {
      const matriz = matrizDeServicio(servicio);
      if (matriz && !primeroPorMatriz.has(matriz)) primeroPorMatriz.set(matriz, servicio);
    }
    if (primeroPorMatriz.size > 0) return [...primeroPorMatriz.values()];
  }

  const normalizedRequest = normalizeServiceText(descripcion);
  const matchesByCode = servicios.filter((servicio) =>
    isExplicitlyMentioned(normalizedRequest, servicio.codigo)
  );
  const matchesByName = servicios.filter((servicio) =>
    isExplicitlyMentioned(normalizedRequest, servicio.nombre)
  );
  if (matchesByCode.length > 0 || matchesByName.length > 0) {
    return deduplicarPorNombre([...matchesByCode, ...matchesByName], preciosHistoricos);
  }

  const puntuadosGlobal = servicios
    .map((servicio) => ({ servicio, puntaje: puntuarServicio(terminosTexto, servicio) }))
    .filter((item) => item.puntaje > 0)
    .sort((a, b) =>
      b.puntaje - a.puntaje ||
      Number(preciosHistoricos.has(b.servicio.id_servicio)) - Number(preciosHistoricos.has(a.servicio.id_servicio))
    );
  if (puntuadosGlobal.length > 0) {
    return deduplicarPorNombre(puntuadosGlobal.map((item) => item.servicio), preciosHistoricos);
  }

  return servicios.slice(0, 1);
};

const parseRequestedServices = (
  description: string,
  services: Array<{ id_servicio: string; codigo: string }>
): ClientRequestedServiceInput[] => {
  const marker = 'Servicios seleccionados del catálogo:';
  const markerIndex = description.indexOf(marker);
  if (markerIndex < 0) return [];

  return description
    .slice(markerIndex + marker.length)
    .split(/\r?\n/)
    .flatMap((line) => {
      const match = line.trim().match(/^-\s+(\S+).*?\s+×\s+(\d+)\s*$/u);
      if (!match) return [];
      const service = services.find(
        (item) => normalizeServiceText(item.codigo) === normalizeServiceText(match[1])
      );
      return service ? [{ id_servicio: service.id_servicio, cantidad: Number(match[2]) }] : [];
    });
};

const generarBorradorAutomatico = async (
  id_solicitud: string,
  id_cliente: string,
  descripcion: string,
  requestedServices: ClientRequestedServiceInput[] = []
): Promise<void> => {
  try {
    // Detectar características desde la descripción del cliente
    const texto = descripcion.toLowerCase();
    const matrices = detectarMatrices(texto);
    const esAgua  = matrices.has('agua');
    const esSuelo = matrices.has('suelo');
    const esAire  = matrices.has('aire');

    const serviciosActivos = await prisma.comercial_Servicio.findMany({
      where: { activo: true },
      orderBy: { creado_en: 'desc' },
      select: {
        id_servicio: true,
        codigo: true,
        nombre: true,
        descripcion: true,
        tipo_servicio: { select: { nombre: true } },
      },
    });
    const preciosHistoricos = await obtenerUltimosPreciosHistoricos(
      serviciosActivos.map((service) => service.id_servicio),
      serviciosActivos.map((service) => service.nombre)
    );

    // Detectar número de muestras desde descripción
    const matchMuestras = texto.match(/(\d+)\s*(?:punto|muestra|estacion|calicata)/);
    const numMuestras = matchMuestras ? parseInt(matchMuestras[1]) : 3;

    const marker = 'Servicios seleccionados del catálogo:';
    const solicitudesExplicitas = requestedServices.length > 0
      ? requestedServices
      : parseRequestedServices(descripcion, serviciosActivos);
    const haySeleccionExplicita = requestedServices.length > 0 || descripcion.includes(marker);
    const serviciosExplicitos = solicitudesExplicitas.flatMap((requested) => {
      const service = serviciosActivos.find((item) => item.id_servicio === requested.id_servicio);
      return service ? [{ ...service, cantidad: requested.cantidad }] : [];
    });
    if (haySeleccionExplicita && serviciosExplicitos.length !== solicitudesExplicitas.length) {
      throw new Error('Uno o más servicios seleccionados ya no están disponibles.');
    }

    // Sin selección explícita: elegir servicios según la matriz y los términos de la descripción
    const serviciosFinales: Array<ServicioCatalogo & { cantidad: number }> = haySeleccionExplicita
      ? serviciosExplicitos
      : seleccionarServiciosPorDescripcion(descripcion, serviciosActivos, preciosHistoricos)
        .map((service) => ({ ...service, cantidad: numMuestras }));

    if (serviciosFinales.length === 0) {
      throw new Error('No hay servicios activos en el catálogo para crear el borrador.');
    }

    const totalUnidades = serviciosFinales.reduce((sum, service) => sum + service.cantidad, 0);

    // Obtener admin del sistema (creador del borrador)
    const admin = await prisma.seguridad_UsuarioAdmin.findFirst({
      where: { activo: true },
    });
    if (!admin) throw new Error('No hay un administrador activo para crear el borrador.');

    // Pedir estimado al microservicio ML
    const ahora = new Date();
    const cliente = await prisma.comercial_Cliente.findUnique({
      where: { id_cliente },
      select: { ruc: true },
    });

    let montoML = 0;
    try {
      const mlRes = await fetch(`${process.env.ML_SERVICE_URL || 'http://localhost:8000'}/predict/cotizacion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anio_final:        ahora.getFullYear(),
          mes_final:         ahora.getMonth() + 1,
          num_version:       1,
          ruc_tipo:          cliente?.ruc?.startsWith('10') ? 1 : cliente?.ruc?.startsWith('20') ? 2 : 0,
          num_parametros:    esAgua ? 8 : esSuelo ? 5 : 3,
          num_matrices:      1,
          num_muestras:      haySeleccionExplicita ? totalUnidades : numMuestras,
          num_partidas:      serviciosFinales.length,
          len_texto:         descripcion.length * 10,
          agua_superficial:  esAgua && !texto.includes('subterr') ? 1 : 0,
          agua_subterranea:  texto.includes('subterr') ? 1 : 0,
          agua_residual:     texto.includes('residual') ? 1 : 0,
          suelo:             esSuelo ? 1 : 0,
          aire:              esAire ? 1 : 0,
          ph: esAgua ? 1 : 0, dbo: esAgua ? 1 : 0, dqo: esAgua ? 1 : 0,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (mlRes.ok) {
        const mlData = await mlRes.json() as { monto_estimado: number };
        montoML = mlData.monto_estimado;
      }
    } catch {
      // ML no disponible — usar mediana histórica como fallback
      montoML = 2124;
    }

    // Crear cotización borrador
    const codigo = `COT-${ahora.toISOString().slice(0, 10).replace(/-/g, '')}-${randomUUID().slice(0, 8).toUpperCase()}`;

    const cotizacion = await prisma.comercial_Cotizacion.create({
      data: {
        codigo,
        id_cliente,
        id_solicitud,
        estado: 'borrador',
        id_admin_creador: admin.id_admin,
        versiones: {
          create: {
            numero_version: 1,
            id_admin_editor: admin.id_admin,
            notas: `Borrador automático. Estimado total ML: S/ ${montoML.toFixed(2)}.`,
            detalles: {
              create: serviciosFinales.map((service) => {
                const histPrecio = preciosHistoricos.get(service.id_servicio);
                const precioUnit = histPrecio
                  ? histPrecio.precio_unit
                  : montoML > 0
                      ? Math.round((montoML / (totalUnidades || 1)) * 100) / 100
                    : 450;
                return {
                  id_servicio:  service.id_servicio,
                  cantidad:     service.cantidad,
                  precio_unit:  precioUnit,
                };
              }),
            },
          },
        },
      },
      include: { versiones: { select: { id_version: true } } },
    });

    // Marcar la solicitud como lista antes de guardar la predicción opcional.
    await prisma.comercial_SolicitudCotizacion.update({
      where: { id_solicitud },
      data: { estado: 'en_proceso' },
    });

    // Guardar predicción ML en BD; una falla aquí no invalida el borrador.
    if (montoML > 0) {
      try {
        const idModelo = await prisma.ml_Modelo.findFirst({
          where: { estado: 'activo' },
          select: { id_modelo: true },
        });
        if (idModelo && cotizacion.versiones[0]) {
          await prisma.ml_Prediccion.create({
            data: {
              id_modelo:             idModelo.id_modelo,
              id_version_cotizacion: cotizacion.versiones[0].id_version,
              valor_predicho:        montoML,
              features_usadas: {
                num_muestras: haySeleccionExplicita ? totalUnidades : numMuestras,
                num_partidas: serviciosFinales.length,
                servicios: serviciosFinales.map((s) => s.codigo),
                es_agua:  esAgua,
                es_suelo: esSuelo,
                es_aire: esAire,
              } as never,
            },
          });
        }
      } catch (error) {
        logger.warn(`[ML-AUTO] No se pudo guardar la predicción de ${id_solicitud}.`, error);
      }
    }

    console.info(`[ML-AUTO] Borrador ${codigo} creado para solicitud ${id_solicitud} | ML: S/ ${montoML}`);
  } catch (err) {
    logger.error(`[ML-AUTO] Error generando borrador para solicitud ${id_solicitud}.`, err);
    try {
      await prisma.comercial_SolicitudCotizacion.update({
        where: { id_solicitud },
        data: { estado: 'error_borrador' },
      });
    } catch (statusError) {
      logger.error(`[ML-AUTO] No se pudo actualizar el estado de solicitud ${id_solicitud}.`, statusError);
    }
  }
};

export const reintentarBorrador = async (id_solicitud: string) => {
  const solicitud = await prisma.comercial_SolicitudCotizacion.findUnique({
    where: { id_solicitud },
    select: { id_solicitud: true, id_cliente: true, descripcion: true, estado: true, actualizado_en: true },
  });
  if (!solicitud) {
    throw Object.assign(new Error('La solicitud no existe.'), { statusCode: 404 });
  }
  if (!['pendiente', 'error_borrador'].includes(solicitud.estado)) {
    throw Object.assign(
      new Error('Solo se puede reintentar el borrador en solicitudes pendientes o con error.'),
      { statusCode: 409 }
    );
  }

  const borradorExistente = await prisma.comercial_Cotizacion.findFirst({
    where: { id_solicitud, estado: 'borrador' },
    select: { id_cotizacion: true },
  });
  if (borradorExistente) {
    return prisma.comercial_SolicitudCotizacion.update({
      where: { id_solicitud },
      data: { estado: 'en_proceso' },
      select: { id_solicitud: true, estado: true },
    });
  }

  if (
    solicitud.estado === 'pendiente' &&
    Date.now() - solicitud.actualizado_en.getTime() < 60_000
  ) {
    throw Object.assign(
      new Error('El borrador todavía se está generando. Intenta de nuevo en un minuto.'),
      { statusCode: 409 }
    );
  }

  await generarBorradorAutomatico(id_solicitud, solicitud.id_cliente, solicitud.descripcion ?? '');

  const resultado = await prisma.comercial_SolicitudCotizacion.findUnique({
    where: { id_solicitud },
    select: { id_solicitud: true, estado: true },
  });
  if (resultado?.estado === 'error_borrador') {
    throw Object.assign(new Error('No se pudo generar el borrador. Revisa los servicios y vuelve a intentarlo.'), {
      statusCode: 500,
    });
  }
  return resultado;
};

export const listClientRequests = async () => {
  const solicitudes = await prisma.comercial_SolicitudCotizacion.findMany({
    include: {
      cliente: { select: { id_cliente: true, razon_social: true, correo: true } },
      cotizaciones: { select: { id_cotizacion: true, codigo: true, estado: true } },
    },
    orderBy: { creado_en: 'desc' },
  });
  const retryCutoff = Date.now() - 60_000;
  return solicitudes.map((solicitud) => ({
    ...solicitud,
    puede_reintentar_borrador: solicitud.estado === 'error_borrador' || (
      solicitud.estado === 'pendiente' &&
      solicitud.actualizado_en.getTime() <= retryCutoff
    ),
  }));
};

export const updateClientRequestStatus = async (
  id_solicitud: string,
  estado: Exclude<ClientRequestStatus, 'cotizada'>
) => {
  const solicitud = await prisma.comercial_SolicitudCotizacion.findUnique({
    where: { id_solicitud },
    select: { cotizaciones: { select: { id_cotizacion: true } } },
  });
  if (!solicitud) throw Object.assign(new Error('Solicitud no encontrada.'), { statusCode: 404 });
  if (solicitud.cotizaciones.length > 0) {
    throw Object.assign(new Error('El estado no se puede cambiar porque la solicitud ya tiene una cotización.'), { statusCode: 409 });
  }

  return prisma.comercial_SolicitudCotizacion.update({
    where: { id_solicitud },
    data: { estado },
    include: {
      cliente: { select: { id_cliente: true, razon_social: true, correo: true } },
      cotizaciones: { select: { id_cotizacion: true, codigo: true, estado: true } },
    },
  });
};

export const createAndSendRequestQuote = async (
  id_solicitud: string,
  id_admin: string,
  input: ClientRequestQuoteInput
) => {
  const result = await prisma.$transaction(async (transaction) => {
    const solicitud = await transaction.comercial_SolicitudCotizacion.findUnique({
      where: { id_solicitud },
      include: { cliente: { select: { id_cliente: true } } },
    });
    if (!solicitud) {
      throw Object.assign(new Error('Solicitud no encontrada.'), { statusCode: 404 });
    }
    if (solicitud.estado === 'cancelada') {
      throw Object.assign(new Error('No se puede cotizar una solicitud cancelada.'), { statusCode: 409 });
    }

    const cotizacionExistente = await transaction.comercial_Cotizacion.findFirst({
      where: { id_solicitud },
      select: { id_cotizacion: true },
    });
    if (cotizacionExistente) {
      throw Object.assign(new Error('Esta solicitud ya tiene una cotización asociada.'), { statusCode: 409 });
    }

    const serviceIds = [...new Set(input.detalles.map((detalle) => detalle.id_servicio))];
    const serviciosActivos = await transaction.comercial_Servicio.findMany({
      where: { id_servicio: { in: serviceIds }, activo: true },
      select: { id_servicio: true },
    });
    if (serviciosActivos.length !== serviceIds.length) {
      throw Object.assign(new Error('Uno o más servicios no existen o están inactivos.'), { statusCode: 400 });
    }

    const codigo = `COT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomUUID().slice(0, 8).toUpperCase()}`;
    const cotizacion = await transaction.comercial_Cotizacion.create({
      data: {
        codigo,
        id_cliente: solicitud.id_cliente,
        id_solicitud,
        estado: 'enviada',
        id_admin_creador: id_admin,
        versiones: {
          create: {
            numero_version: 1,
            id_admin_editor: id_admin,
            notas: input.notas?.trim() || null,
            detalles: {
              create: input.detalles.map((detalle) => ({
                id_servicio: detalle.id_servicio,
                cantidad: detalle.cantidad,
                precio_unit: detalle.precio_unit,
              })),
            },
            ...(input.condiciones?.trim() && {
              condiciones: {
                create: { descripcion: input.condiciones.trim(), tipo: 'general' },
              },
            }),
            entregables: {
              create: {
                descripcion: 'Informe de resultados',
                plazo_dias: input.plazo_dias,
              },
            },
          },
        },
      },
      include: { versiones: { select: { id_version: true } } },
    });

    const envio = await transaction.portal_EnvioCotizacion.create({
      data: {
        id_version: cotizacion.versiones[0].id_version,
        id_cliente: solicitud.id_cliente,
        id_admin,
        estado: 'enviada',
      },
      include: {
        version: {
          include: {
            cotizacion: { select: { codigo: true } },
            detalles: { include: { servicio: { select: { nombre: true } } } },
            cargos_adicionales: true,
            condiciones: true,
            entregables: true,
          },
        },
      },
    });
    const solicitudActualizada = await transaction.comercial_SolicitudCotizacion.update({
      where: { id_solicitud },
      data: { estado: 'cotizada' },
      include: { cliente: { select: { id_cliente: true, razon_social: true, correo: true } } },
    });

    return { solicitud: solicitudActualizada, cotizacion: envio };
  });

  // Disparar predicción ML en background — no bloquea la respuesta
  const id_version = result.cotizacion.version?.id_version;
  if (id_version) setImmediate(() => dispararPrediccionMLPublic(id_version));

  return result;
};

export const respondToClientQuote = async (
  id_cliente: string,
  id_usuario_cliente: string,
  data: Pick<RespuestaCotizacionInput, 'id_envio' | 'decision' | 'comentario'>
) => {
  return prisma.$transaction(async (transaction) => {
    const envio = await transaction.portal_EnvioCotizacion.findFirst({
      where: { id_envio: data.id_envio, id_cliente },
      select: {
        id_envio: true,
        id_version: true,
        id_admin: true,
        version: { select: { id_cotizacion: true } },
      },
    });
    if (!envio) throw Object.assign(new Error('Cotización no encontrada.'), { statusCode: 404 });

    const respuestaExistente = await transaction.portal_RespuestaClienteCotizacion.findFirst({
      where: { id_envio: envio.id_envio, id_usuario_cliente },
      select: { id_respuesta: true },
    });
    if (respuestaExistente) {
      throw Object.assign(new Error('Ya respondiste esta cotización.'), { statusCode: 409 });
    }

    const respuesta = await transaction.portal_RespuestaClienteCotizacion.create({
      data: {
        id_envio: envio.id_envio,
        id_usuario_cliente,
        decision: data.decision,
        comentario: data.comentario ?? null,
      },
    });
    await transaction.portal_EnvioCotizacion.update({
      where: { id_envio: envio.id_envio },
      data: { estado: 'respondida' },
    });

    await transaction.comercial_Cotizacion.update({
      where: { id_cotizacion: envio.version.id_cotizacion },
      data: { estado: data.decision },
    });

    if (data.decision === 'aprobada') {
      let ordenServicio = await transaction.operacion_OrdenServicio.findFirst({
        where: { id_version_cotizacion: envio.id_version },
        select: { id_orden_servicio: true },
      });
      if (!ordenServicio) {
        const codigo = `OS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomUUID()
          .slice(0, 8)
          .toUpperCase()}`;
        ordenServicio = await transaction.operacion_OrdenServicio.create({
          data: {
            codigo,
            id_version_cotizacion: envio.id_version,
            estado: 'programada',
          },
          select: { id_orden_servicio: true },
        });
      }

      const informeExistente = await transaction.laboratorio_Informe.findFirst({
        where: { id_orden_servicio: ordenServicio.id_orden_servicio },
        select: { id_informe: true },
      });
      if (!informeExistente) {
        const codigoInforme = `INF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomUUID()
          .slice(0, 8)
          .toUpperCase()}`;
        await transaction.laboratorio_Informe.create({
          data: {
            codigo: codigoInforme,
            id_orden_servicio: ordenServicio.id_orden_servicio,
            id_admin_editor: envio.id_admin,
            estado: 'borrador',
          },
        });
      }
    }

    return respuesta;
  });
};

export const createClientMessage = async (
  id_cliente: string,
  id_usuario_cliente: string,
  id_solicitud: string,
  contenido: string
) => {
  const solicitud = await prisma.comercial_SolicitudCotizacion.findFirst({
    where: { id_solicitud, id_cliente },
    select: { id_solicitud: true },
  });
  if (!solicitud) throw Object.assign(new Error('Solicitud no encontrada.'), { statusCode: 404 });

  return prisma.portal_Mensaje.create({
    data: { id_solicitud: solicitud.id_solicitud, id_usuario_cliente, contenido: contenido.trim() },
    include: { usuario_cliente: { select: { correo: true } } },
  });
};

export const listEnviosCotizacion = async () =>
  prisma.portal_EnvioCotizacion.findMany({
    include: { version: true, cliente: true, admin: { select: { id_admin: true, correo: true } } },
    orderBy: { enviado_en: 'desc' },
  });

export const createEnvioCotizacion = async (data: EnvioCotizacionInput) =>
  prisma.portal_EnvioCotizacion.create({
    data: {
      id_version: data.id_version,
      id_cliente: data.id_cliente,
      id_admin: data.id_admin,
      estado: data.estado ?? 'enviada',
    },
    include: { version: true, cliente: true, admin: { select: { id_admin: true, correo: true } } },
  });

export const listRespuestasCotizacion = async () =>
  prisma.portal_RespuestaClienteCotizacion.findMany({
    include: { envio: true, usuario_cliente: true },
    orderBy: { respondido_en: 'desc' },
  });

export const createRespuestaCotizacion = async (data: RespuestaCotizacionInput) =>
  prisma.portal_RespuestaClienteCotizacion.create({
    data: {
      id_envio: data.id_envio,
      id_usuario_cliente: data.id_usuario_cliente,
      decision: data.decision,
      comentario: data.comentario ?? null,
    },
    include: { envio: true, usuario_cliente: true },
  });

export const listMensajes = async () =>
  prisma.portal_Mensaje.findMany({
    include: {
      solicitud: true,
      admin: { select: { id_admin: true, correo: true } },
      usuario_cliente: true,
    },
    orderBy: { creado_en: 'desc' },
  });

export const createMensaje = async (data: MensajePortalInput) =>
  prisma.portal_Mensaje.create({
    data: {
      id_solicitud: data.id_solicitud ?? null,
      id_admin: data.id_admin ?? null,
      id_usuario_cliente: data.id_usuario_cliente ?? null,
      contenido: data.contenido.trim(),
    },
    include: {
      solicitud: true,
      admin: { select: { id_admin: true, correo: true } },
      usuario_cliente: true,
    },
  });

export const listEntregasInforme = async () =>
  prisma.portal_EntregaInforme.findMany({
    include: { informe: true, cliente: true, admin: { select: { id_admin: true, correo: true } } },
    orderBy: { entregado_en: 'desc' },
  });

export const createEntregaInforme = async (data: EntregaInformeInput) =>
  prisma.portal_EntregaInforme.create({
    data: {
      id_informe: data.id_informe,
      id_cliente: data.id_cliente,
      id_admin: data.id_admin,
    },
    include: { informe: true, cliente: true, admin: { select: { id_admin: true, correo: true } } },
  });

export const getResumen = async () => {
  const [cotizaciones, respuestas, mensajes, entregas] = await Promise.all([
    prisma.portal_EnvioCotizacion.count(),
    prisma.portal_RespuestaClienteCotizacion.count(),
    prisma.portal_Mensaje.count(),
    prisma.portal_EntregaInforme.count(),
  ]);

  return {
    cotizaciones,
    respuestas,
    mensajes,
    entregas,
    total: cotizaciones + respuestas + mensajes + entregas,
  };
};
