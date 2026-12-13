import { Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import prisma from '../../config/prisma';
import {
  predecirMontoCotizacion,
  guardarPrediccion,
  obtenerOCrearModeloActivo,
} from '../ml/ml.service';
import logger from '../../utils/logger';

export type ClienteCreateInput = {
  razon_social: string;
  correo: string;
  telefono?: string | null;
  direccion?: string | null;
  ruc?: string | null;
  activo?: boolean;
};

export type ClienteUpdateInput = Partial<ClienteCreateInput>;

export type TipoServicioCreateInput = {
  nombre: string;
  descripcion?: string | null;
  activo?: boolean;
};

export type TipoServicioUpdateInput = Partial<TipoServicioCreateInput>;

export type ServicioCreateInput = {
  id_tipo_servicio: string;
  codigo: string;
  nombre: string;
  descripcion?: string | null;
  activo?: boolean;
};

export type ServicioUpdateInput = Partial<ServicioCreateInput>;

export type SolicitudCreateInput = {
  id_cliente: string;
  descripcion?: string | null;
  detalles_ambientales?: Array<{
    tipo_muestra?: string | null;
    matriz_ambiental?: string | null;
    descripcion?: string | null;
  }>;
  ubicaciones_muestreo?: Array<{
    nombre?: string | null;
    coordenadas?: string | null;
    descripcion?: string | null;
  }>;
};

export type CotizacionDetalleInput = {
  id_servicio: string;
  cantidad: number;
  precio_unit?: number | null;
  componentes?: Array<{
    nombre: string;
    tipo: string;
    valor: number;
  }>;
};

export type CotizacionCargoAdicionalInput = {
  nombre: string;
  descripcion?: string;
  cantidad: number;
  precio_unit: number;
};

export type CotizacionCreateInput = {
  codigo: string;
  id_cliente: string;
  id_solicitud?: string | null;
  id_admin: string;
  detalles: CotizacionDetalleInput[];
};

export type MatrizEnsayo = 'AGUA' | 'AIRE' | 'SUELO' | 'RUIDO';

export type CotizacionManualInput = {
  codigo: string;
  id_cliente: string;
  id_solicitud?: string | null;
  id_admin: string;
  notas?: string | null;
  plazo_dias?: number | null;
  lineas: Array<{
    codigo: string;
    matriz: MatrizEnsayo;
    nombre: string;
    metodo?: string | null;
    acreditacion?: string | null;
    cantidad: number;
    precio_unit: number;
  }>;
  cargos?: CotizacionCargoAdicionalInput[];
};

const MATRIZ_TIPO_SERVICIO: Record<MatrizEnsayo, { nombre: string; descripcion: string }> = {
  AGUA: { nombre: 'Análisis de Agua', descripcion: 'Análisis fisicoquímico y microbiológico de agua' },
  AIRE: { nombre: 'Análisis de Aire', descripcion: 'Monitoreo de calidad del aire y emisiones' },
  SUELO: { nombre: 'Análisis de Suelo', descripcion: 'Análisis de composición y contaminantes del suelo' },
  RUIDO: { nombre: 'Análisis de Ruido', descripcion: 'Monitoreo de niveles de ruido ambiental' },
};

const normalizeText = (value?: string | null): string | null => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const servicioSelect = {
  id_servicio: true,
  id_tipo_servicio: true,
  codigo: true,
  nombre: true,
  descripcion: true,
  activo: true,
  creado_en: true,
  tipo_servicio: {
    select: {
      id_tipo_servicio: true,
      nombre: true,
      descripcion: true,
      activo: true,
      creado_en: true,
    },
  },
};

export const listClientes = async () =>
  prisma.comercial_Cliente.findMany({
    orderBy: { creado_en: 'desc' },
  });

export const getClienteById = async (id_cliente: string) =>
  prisma.comercial_Cliente.findUnique({ where: { id_cliente } });

export const createCliente = async (data: ClienteCreateInput) =>
  prisma.comercial_Cliente.create({
    data: {
      razon_social: data.razon_social.trim(),
      correo: data.correo.trim(),
      telefono: normalizeText(data.telefono),
      direccion: normalizeText(data.direccion),
      ruc: normalizeText(data.ruc),
      activo: data.activo ?? true,
    },
  });

export const updateCliente = async (id_cliente: string, data: ClienteUpdateInput) =>
  prisma.comercial_Cliente.update({
    where: { id_cliente },
    data: {
      ...(data.razon_social !== undefined && { razon_social: data.razon_social.trim() }),
      ...(data.correo !== undefined && { correo: data.correo.trim() }),
      ...(data.telefono !== undefined && { telefono: normalizeText(data.telefono) }),
      ...(data.direccion !== undefined && { direccion: normalizeText(data.direccion) }),
      ...(data.ruc !== undefined && { ruc: normalizeText(data.ruc) }),
      ...(data.activo !== undefined && { activo: data.activo }),
    },
  });

export const deleteCliente = async (id_cliente: string) =>
  prisma.comercial_Cliente.update({
    where: { id_cliente },
    data: { activo: false },
  });

export const listTiposServicio = async () =>
  prisma.comercial_TipoServicio.findMany({
    orderBy: { nombre: 'asc' },
  });

export const getTipoServicioById = async (id_tipo_servicio: string) =>
  prisma.comercial_TipoServicio.findUnique({ where: { id_tipo_servicio } });

export const createTipoServicio = async (data: TipoServicioCreateInput) =>
  prisma.comercial_TipoServicio.create({
    data: {
      nombre: data.nombre.trim(),
      descripcion: normalizeText(data.descripcion),
      activo: data.activo ?? true,
    },
  });

export const updateTipoServicio = async (id_tipo_servicio: string, data: TipoServicioUpdateInput) =>
  prisma.comercial_TipoServicio.update({
    where: { id_tipo_servicio },
    data: {
      ...(data.nombre !== undefined && { nombre: data.nombre.trim() }),
      ...(data.descripcion !== undefined && { descripcion: normalizeText(data.descripcion) }),
      ...(data.activo !== undefined && { activo: data.activo }),
    },
  });

export const deleteTipoServicio = async (id_tipo_servicio: string) =>
  prisma.comercial_TipoServicio.update({
    where: { id_tipo_servicio },
    data: { activo: false },
  });

export const listServicios = async () =>
  enrichServicesWithHistoricalPrices(await prisma.comercial_Servicio.findMany({
    select: servicioSelect,
    orderBy: { creado_en: 'desc' },
  }));

const enrichServicesWithHistoricalPrices = async <T extends { id_servicio: string; nombre: string }>(servicios: T[]) => {
  const preciosHistoricos = await obtenerUltimosPreciosHistoricos(
    servicios.map((servicio) => servicio.id_servicio),
    servicios.map((servicio) => servicio.nombre)
  );

  return servicios.map((servicio) => {
    const precio = preciosHistoricos.get(servicio.id_servicio);
    return {
      ...servicio,
      precio_historico_unit: precio?.precio_unit ?? null,
      cotizacion_historica: precio?.codigo_cotizacion ?? null,
      fecha_precio_historico: precio?.fecha.toISOString() ?? null,
    };
  });
};

export type PrecioHistoricoServicio = {
  precio_unit: number;
  codigo_cotizacion: string;
  fecha: Date;
};

const normalizeHistoricalText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\bfisico\s+quimico\b/g, 'fisicoquimico')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const historicalServiceTerms = (name: string): string[] =>
  normalizeHistoricalText(name)
    .split(' ')
    .filter((term) => term.length > 1 && !['analisis', 'monitoreo', 'calidad', 'servicio', 'de', 'del', 'la', 'el', 'en', 'para'].includes(term));

const isJsonObject = (value: Prisma.JsonValue | null): value is Prisma.JsonObject =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const parseHistoricalDate = (value: Prisma.JsonValue | undefined, year: number): Date => {
  if (typeof value === 'string') {
    const numericDate = value.match(/^([0-3]?\d)[./-]([01]?\d)[./-](\d{2,4})$/);
    if (numericDate) {
      const dateYear = Number(numericDate[3].length === 2 ? `20${numericDate[3]}` : numericDate[3]);
      return new Date(Date.UTC(dateYear, Number(numericDate[2]) - 1, Number(numericDate[1])));
    }

    const parsedDate = new Date(value);
    if (!Number.isNaN(parsedDate.getTime())) return parsedDate;
  }
  return new Date(Date.UTC(year, 0, 1));
};

const parseQuoteSequence = (value: string): number => {
  const match = value.match(/(?:COTI?)[^\d]*(\d{1,5})/i);
  return match ? Number(match[1]) : 0;
};

export const obtenerUltimosPreciosHistoricos = async (
  idServicios: string[],
  nombresServicios: string[]
) => {
  const latest = new Map<string, PrecioHistoricoServicio>();
  const rankingByService = new Map<string, { date: number; sequence: number }>();
  if (idServicios.length === 0) return latest;

  const registros = await prisma.datos_RegistroRecopilado.findMany({
    select: { datos_raw: true },
  });
  const termsByService = new Map(
    idServicios.map((id, index) => [id, historicalServiceTerms(nombresServicios[index])])
  );

  for (const registro of registros) {
    if (!isJsonObject(registro.datos_raw)) continue;
    const document = registro.datos_raw;
    const items = document.items_precio_candidatos;
    if (!Array.isArray(items)) continue;

    const year = typeof document.anio_carpeta === 'string' ? Number(document.anio_carpeta) : 0;
    const date = parseHistoricalDate(document.fecha_candidata, year);
    const filename = typeof document.archivo === 'string' ? document.archivo : '';
    const quoteCode = filename || (
      typeof document.codigo_candidato === 'string' ? document.codigo_candidato : ''
    );
    const sequence = parseQuoteSequence(filename || quoteCode);

    for (const item of items) {
      if (!isJsonObject(item)) continue;
      const description = typeof item.descripcion === 'string' ? item.descripcion : '';
      const price = typeof item.precio_unit === 'number' ? item.precio_unit : null;
      if (!description || price === null || price < 0) continue;

      const itemTerms = new Set(normalizeHistoricalText(description).split(' '));
      for (const idServicio of idServicios) {
        const serviceTerms = termsByService.get(idServicio) ?? [];
        if (serviceTerms.length === 0 || !serviceTerms.every((term) => itemTerms.has(term))) continue;

        const currentRanking = rankingByService.get(idServicio);
        const isNewer = !currentRanking
          || date.getTime() > currentRanking.date
          || (date.getTime() === currentRanking.date && sequence > currentRanking.sequence);
        if (!isNewer) continue;

        latest.set(idServicio, {
          precio_unit: price,
          codigo_cotizacion: quoteCode,
          fecha: date,
        });
        rankingByService.set(idServicio, { date: date.getTime(), sequence });
      }
    }
  }

  return latest;
};

export const getServicioById = async (id_servicio: string) =>
  prisma.comercial_Servicio.findUnique({
    where: { id_servicio },
    select: servicioSelect,
  });

export const createServicio = async (data: ServicioCreateInput) =>
  prisma.comercial_Servicio.create({
    data: {
      id_tipo_servicio: data.id_tipo_servicio,
      codigo: data.codigo.trim(),
      nombre: data.nombre.trim(),
      descripcion: normalizeText(data.descripcion),
      activo: data.activo ?? true,
    },
    select: servicioSelect,
  });

export const updateServicio = async (id_servicio: string, data: ServicioUpdateInput) =>
  prisma.comercial_Servicio.update({
    where: { id_servicio },
    data: {
      ...(data.id_tipo_servicio !== undefined && { id_tipo_servicio: data.id_tipo_servicio }),
      ...(data.codigo !== undefined && { codigo: data.codigo.trim() }),
      ...(data.nombre !== undefined && { nombre: data.nombre.trim() }),
      ...(data.descripcion !== undefined && { descripcion: normalizeText(data.descripcion) }),
      ...(data.activo !== undefined && { activo: data.activo }),
    },
    select: servicioSelect,
  });

export const deleteServicio = async (id_servicio: string) =>
  prisma.comercial_Servicio.update({
    where: { id_servicio },
    data: { activo: false },
    select: servicioSelect,
  });

export const listSolicitudes = async () =>
  prisma.comercial_SolicitudCotizacion.findMany({
    include: {
      cliente: true,
      detalles_ambientales: true,
      ubicaciones_muestreo: true,
      cotizaciones: true,
    },
    orderBy: { creado_en: 'desc' },
  });

export const createSolicitud = async (data: SolicitudCreateInput) =>
  prisma.comercial_SolicitudCotizacion.create({
    data: {
      id_cliente: data.id_cliente,
      descripcion: normalizeText(data.descripcion),
      detalles_ambientales: {
        create: data.detalles_ambientales?.map((detalle) => ({
          tipo_muestra: normalizeText(detalle.tipo_muestra),
          matriz_ambiental: normalizeText(detalle.matriz_ambiental),
          descripcion: normalizeText(detalle.descripcion),
        })),
      },
      ubicaciones_muestreo: {
        create: data.ubicaciones_muestreo?.map((ubicacion) => ({
          nombre: normalizeText(ubicacion.nombre),
          coordenadas: normalizeText(ubicacion.coordenadas),
          descripcion: normalizeText(ubicacion.descripcion),
        })),
      },
    },
    include: {
      cliente: true,
      detalles_ambientales: true,
      ubicaciones_muestreo: true,
    },
  });

const cotizacionInclude = {
  cliente: true,
  solicitud: true,
  versiones: {
    orderBy: { numero_version: 'desc' as const },
    include: {
      detalles: {
        include: {
          servicio: { include: { tipo_servicio: true } },
          componentes_costo: true,
          parametros_ofertados: true,
        },
      },
      cargos_adicionales: true,
      condiciones: true,
      entregables: true,
      predicciones_ml: { include: { modelo: true, evaluacion: true } },
    },
  },
};

export const listCotizaciones = async () =>
  prisma.comercial_Cotizacion.findMany({
    include: cotizacionInclude,
    orderBy: { creado_en: 'desc' },
  });

export const createCotizacion = async (data: CotizacionCreateInput) =>
  prisma.$transaction(async (tx) => {
    if (data.id_solicitud) {
      const solicitud = await tx.comercial_SolicitudCotizacion.findUnique({
        where: { id_solicitud: data.id_solicitud },
        select: { id_cliente: true },
      });
      if (!solicitud) throw Object.assign(new Error('La solicitud no existe.'), { statusCode: 404 });
      if (solicitud.id_cliente !== data.id_cliente) {
        throw Object.assign(new Error('La solicitud no pertenece al cliente indicado.'), { statusCode: 400 });
      }
    }

    const cotizacionCreada = await tx.comercial_Cotizacion.create({
      data: {
        codigo: data.codigo.trim(),
        id_cliente: data.id_cliente,
        id_solicitud: data.id_solicitud ?? null,
        id_admin_creador: data.id_admin,
        versiones: {
          create: {
            numero_version: 1,
            id_admin_editor: data.id_admin,
            detalles: {
              create: data.detalles.map((detalle) => ({
                id_servicio: detalle.id_servicio,
                cantidad: detalle.cantidad,
                precio_unit: detalle.precio_unit ?? null,
                componentes_costo: {
                  create: detalle.componentes?.map((componente) => ({
                    nombre: componente.nombre.trim(),
                    tipo: componente.tipo,
                    valor: componente.valor,
                  })),
                },
              })),
            },
          },
        },
      },
      include: cotizacionInclude,
    });

    // Actualizar estado de la solicitud a "cotizada" si existe
    if (data.id_solicitud) {
      await tx.comercial_SolicitudCotizacion.update({
        where: { id_solicitud: data.id_solicitud },
        data: { estado: 'cotizada' },
      });
    }

    // Predicción ML asíncrona — no bloquea la respuesta
    const id_version = cotizacionCreada.versiones[0]?.id_version;
    if (id_version) setImmediate(() => dispararPrediccionML(id_version));

    return cotizacionCreada;
  });

export const createCotizacionManual = async (data: CotizacionManualInput) =>
  prisma.$transaction(async (tx) => {
    const cliente = await tx.comercial_Cliente.findUnique({
      where: { id_cliente: data.id_cliente },
      select: { id_cliente: true },
    });
    if (!cliente) throw Object.assign(new Error('El cliente no existe.'), { statusCode: 404 });

    if (data.id_solicitud) {
      const solicitud = await tx.comercial_SolicitudCotizacion.findUnique({
        where: { id_solicitud: data.id_solicitud },
        select: { id_cliente: true },
      });
      if (!solicitud) throw Object.assign(new Error('La solicitud no existe.'), { statusCode: 404 });
      if (solicitud.id_cliente !== data.id_cliente) {
        throw Object.assign(new Error('La solicitud no pertenece al cliente indicado.'), { statusCode: 400 });
      }
    }

    const detalles: Array<{ id_servicio: string; cantidad: number; precio_unit: number }> = [];
    for (const linea of data.lineas) {
      const tipoInfo = MATRIZ_TIPO_SERVICIO[linea.matriz];
      const tipo = await tx.comercial_TipoServicio.upsert({
        where: { nombre: tipoInfo.nombre },
        update: { activo: true },
        create: { nombre: tipoInfo.nombre, descripcion: tipoInfo.descripcion },
      });
      const descripcion = [
        linea.metodo ? `Método: ${linea.metodo}` : null,
        linea.acreditacion ? `Acreditación: ${linea.acreditacion}` : null,
      ].filter(Boolean).join(' · ') || null;

      const servicio = await tx.comercial_Servicio.upsert({
        where: { codigo: linea.codigo },
        update: {
          id_tipo_servicio: tipo.id_tipo_servicio,
          nombre: linea.nombre.trim(),
          descripcion,
          activo: true,
        },
        create: {
          id_tipo_servicio: tipo.id_tipo_servicio,
          codigo: linea.codigo,
          nombre: linea.nombre.trim(),
          descripcion,
        },
      });

      detalles.push({
        id_servicio: servicio.id_servicio,
        cantidad: linea.cantidad,
        precio_unit: linea.precio_unit,
      });
    }

    const cotizacion = await tx.comercial_Cotizacion.create({
      data: {
        codigo: data.codigo,
        id_cliente: data.id_cliente,
        id_solicitud: data.id_solicitud ?? null,
        estado: 'borrador',
        requiere_aprobacion: false,
        id_admin_creador: data.id_admin,
        versiones: {
          create: {
            numero_version: 1,
            id_admin_editor: data.id_admin,
            notas: normalizeText(data.notas),
            detalles: { create: detalles },
            cargos_adicionales: {
              create: (data.cargos ?? []).map((cargo) => ({
                nombre: cargo.nombre.trim(),
                descripcion: normalizeText(cargo.descripcion),
                cantidad: cargo.cantidad,
                precio_unit: cargo.precio_unit,
              })),
            },
            ...(data.plazo_dias
              ? { entregables: { create: { descripcion: 'Informe de resultados', plazo_dias: data.plazo_dias } } }
              : {}),
          },
        },
      },
      include: cotizacionInclude,
    });

    if (data.id_solicitud) {
      await tx.comercial_SolicitudCotizacion.update({
        where: { id_solicitud: data.id_solicitud },
        data: { estado: 'cotizada' },
      });
    }

    return cotizacion;
  });

export const createCotizacionVersion = async (id_cotizacion: string, id_admin: string) =>
  prisma.$transaction(async (tx) => {
    const cotizacion = await tx.comercial_Cotizacion.findUnique({
      where: { id_cotizacion },
      include: {
        versiones: {
          orderBy: { numero_version: 'desc' },
          take: 1,
          include: {
            detalles: {
              include: { componentes_costo: true, parametros_ofertados: true },
            },
            cargos_adicionales: true,
          },
        },
      },
    });
    if (!cotizacion) throw Object.assign(new Error('La cotización no existe.'), { statusCode: 404 });
    if (cotizacion.estado === 'borrador') {
      throw Object.assign(new Error('Envía o cierra la versión actual antes de crear otra.'), { statusCode: 409 });
    }

    const ultimaVersion = cotizacion.versiones[0];
    if (!ultimaVersion) throw Object.assign(new Error('La cotización no tiene una versión para copiar.'), { statusCode: 409 });

    const cotizacionActualizada = await tx.comercial_Cotizacion.update({
      where: { id_cotizacion },
      data: {
        estado: 'borrador',
        versiones: {
          create: {
            numero_version: ultimaVersion.numero_version + 1,
            id_admin_editor: id_admin,
            detalles: {
              create: ultimaVersion.detalles.map((detalle) => ({
                id_servicio: detalle.id_servicio,
                cantidad: detalle.cantidad,
                precio_unit: detalle.precio_unit,
                componentes_costo: {
                  create: detalle.componentes_costo
                    .filter((componente) => componente.id_prediccion === null)
                    .map((componente) => ({
                      nombre: componente.nombre,
                      tipo: componente.tipo,
                      valor: componente.valor,
                    })),
                },
                parametros_ofertados: {
                  create: detalle.parametros_ofertados.map((parametro) => ({
                    id_parametro: parametro.id_parametro,
                  })),
                },
              })),
            },
            cargos_adicionales: {
              create: ultimaVersion.cargos_adicionales.map((cargo) => ({
                nombre: cargo.nombre,
                descripcion: cargo.descripcion,
                cantidad: cargo.cantidad,
                precio_unit: cargo.precio_unit,
              })),
            },
          },
        },
      },
      include: cotizacionInclude,
    });

    // Predicción ML asíncrona en la nueva versión
    const nuevaVersion = cotizacionActualizada.versiones[0];
    if (nuevaVersion) setImmediate(() => dispararPrediccionML(nuevaVersion.id_version));

    return cotizacionActualizada;
  });

export const addCotizacionDetalle = async (id_version: string, detalle: CotizacionDetalleInput) =>
  prisma.$transaction(async (tx) => {
    const version = await tx.comercial_CotizacionVersion.findUnique({
      where: { id_version },
      include: { cotizacion: true },
    });
    if (!version) throw Object.assign(new Error('La versión de cotización no existe.'), { statusCode: 404 });
    if (version.cotizacion.estado !== 'borrador') {
      throw Object.assign(new Error('Solo se pueden modificar versiones en borrador.'), { statusCode: 409 });
    }

    return tx.comercial_CotizacionDetalle.create({
      data: {
        id_version,
        id_servicio: detalle.id_servicio,
        cantidad: detalle.cantidad,
        precio_unit: detalle.precio_unit ?? null,
        componentes_costo: {
          create: detalle.componentes?.map((componente) => ({
            nombre: componente.nombre.trim(),
            tipo: componente.tipo,
            valor: componente.valor,
          })),
        },
      },
      include: {
        servicio: { include: { tipo_servicio: true } },
        componentes_costo: true,
      },
    });
  });

export const updateCotizacionDetallePrecio = async (id_detalle: string, precio_unit: number) =>
  prisma.$transaction(async (tx) => {
    const detalle = await tx.comercial_CotizacionDetalle.findUnique({
      where: { id_detalle },
      include: { version: { include: { cotizacion: true } } },
    });
    if (!detalle) throw Object.assign(new Error('El servicio de la cotización no existe.'), { statusCode: 404 });
    if (detalle.version.cotizacion.estado !== 'borrador') {
      throw Object.assign(new Error('Solo se pueden modificar precios en cotizaciones en borrador.'), { statusCode: 409 });
    }

    return tx.comercial_CotizacionDetalle.update({
      where: { id_detalle },
      data: { precio_unit },
      include: { servicio: { include: { tipo_servicio: true } } },
    });
  });

export const addCotizacionCargoAdicional = async (
  id_version: string,
  cargo: CotizacionCargoAdicionalInput
) =>
  prisma.$transaction(async (tx) => {
    const version = await tx.comercial_CotizacionVersion.findUnique({
      where: { id_version },
      include: { cotizacion: true },
    });
    if (!version) throw Object.assign(new Error('La versión de cotización no existe.'), { statusCode: 404 });
    if (version.cotizacion.estado !== 'borrador') {
      throw Object.assign(new Error('Solo se pueden modificar versiones en borrador.'), { statusCode: 409 });
    }

    return tx.comercial_CargoAdicionalCotizacion.create({
      data: {
        id_version,
        nombre: cargo.nombre.trim(),
        descripcion: cargo.descripcion?.trim() || null,
        cantidad: cargo.cantidad,
        precio_unit: cargo.precio_unit,
      },
    });
  });

// ─── Predicción ML al crear versión ──────────────────────────────────────────

export const dispararPrediccionMLPublic = async (id_version: string): Promise<void> =>
  dispararPrediccionML(id_version);

const dispararPrediccionML = async (id_version: string): Promise<void> => {
  try {
    const version = await prisma.comercial_CotizacionVersion.findUnique({
      where: { id_version },
      include: {
        cotizacion: { include: { cliente: true } },
        detalles: {
          include: {
            servicio: { include: { tipo_servicio: true } },
            parametros_ofertados: { include: { parametro: true } },
          },
        },
      },
    });

    if (!version) return;

    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes  = ahora.getMonth() + 1;

    // Detectar matrices a partir de los tipos de servicio
    const nombresServicios = version.detalles
      .map(d => `${d.servicio.nombre} ${d.servicio.tipo_servicio.nombre}`.toLowerCase())
      .join(' ');

    const features = {
      anio_final:        anio,
      mes_final:         mes,
      num_version:       version.numero_version,
      ruc_tipo:          version.cotizacion.cliente.ruc?.startsWith('10') ? 1
                       : version.cotizacion.cliente.ruc?.startsWith('20') ? 2 : 0,
      num_parametros:    version.detalles.reduce((sum, d) => sum + d.parametros_ofertados.length, 0),
      num_matrices:      [
        'agua superficial', 'agua subterranea', 'suelo', 'aire', 'efluente', 'sedimento', 'agua residual'
      ].filter(m => nombresServicios.includes(m)).length || 1,
      num_muestras:      version.detalles.reduce((sum, d) => sum + d.cantidad, 0),
      num_partidas:      version.detalles.length,
      len_texto:         nombresServicios.length * 10,
      // flags de matrices desde nombre del servicio
      agua_superficial:  nombresServicios.includes('agua superficial') ? 1 : 0,
      agua_subterranea:  nombresServicios.includes('agua subterranea') ? 1 : 0,
      agua_residual:     nombresServicios.includes('agua residual') ? 1 : 0,
      suelo:             nombresServicios.includes('suelo') ? 1 : 0,
      sedimento:         nombresServicios.includes('sedimento') ? 1 : 0,
      aire:              nombresServicios.includes('aire') ? 1 : 0,
      efluente:          nombresServicios.includes('efluente') ? 1 : 0,
    };

    const prediccion = await predecirMontoCotizacion(features);
    if (!prediccion) return;

    const id_modelo = await obtenerOCrearModeloActivo();

    const pred = await guardarPrediccion({
      id_modelo_ml:          id_modelo,
      id_version_cotizacion: id_version,
      valor_predicho:        prediccion.monto_estimado,
      features_usadas:       features as Record<string, unknown>,
    });

    // Crear componente de costo tipo ml_estimado en cada detalle
    for (const detalle of version.detalles) {
      await prisma.comercial_ComponenteCostoCotizacion.create({
        data: {
          id_detalle:    detalle.id_detalle,
          id_prediccion: pred.id_prediccion,
          nombre:        `Estimado ML (${prediccion.modelo_usado})`,
          tipo:          'ml_estimado',
          valor:         prediccion.monto_estimado / version.detalles.length,
        },
      });
    }

    logger.info(`ML: predicción generada para versión ${id_version} → S/ ${prediccion.monto_estimado}`);
  } catch (err) {
    // No bloquear el flujo si ML falla
    logger.warn('ML: no se pudo generar predicción, continuando sin ella.', err);
  }
};

export const asegurarOrdenServicioEInforme = async (
  tx: Prisma.TransactionClient,
  id_version: string,
  id_admin: string
) => {
  let ordenServicio = await tx.operacion_OrdenServicio.findFirst({
    where: { id_version_cotizacion: id_version },
    select: { id_orden_servicio: true },
  });
  if (!ordenServicio) {
    const codigo = `OS-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomUUID()
      .slice(0, 8)
      .toUpperCase()}`;
    ordenServicio = await tx.operacion_OrdenServicio.create({
      data: { codigo, id_version_cotizacion: id_version, estado: 'programada' },
      select: { id_orden_servicio: true },
    });
  }

  const informeExistente = await tx.laboratorio_Informe.findFirst({
    where: { id_orden_servicio: ordenServicio.id_orden_servicio },
    select: { id_informe: true },
  });
  if (!informeExistente) {
    const codigoInforme = `INF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${randomUUID()
      .slice(0, 8)
      .toUpperCase()}`;
    await tx.laboratorio_Informe.create({
      data: {
        codigo: codigoInforme,
        id_orden_servicio: ordenServicio.id_orden_servicio,
        id_admin_editor: id_admin,
        estado: 'borrador',
      },
    });
  }
};

export const sendCotizacion = async (id_cotizacion: string, id_admin: string) =>
  prisma.$transaction(async (tx) => {
    const cotizacion = await tx.comercial_Cotizacion.findUnique({
      where: { id_cotizacion },
      include: {
        versiones: {
          orderBy: { numero_version: 'desc' },
          take: 1,
          include: { detalles: true, cargos_adicionales: true },
        },
      },
    });
    if (!cotizacion) throw Object.assign(new Error('La cotización no existe.'), { statusCode: 404 });
    if (cotizacion.estado !== 'borrador') {
      throw Object.assign(new Error('Solo se pueden enviar cotizaciones en borrador.'), { statusCode: 409 });
    }
    const version = cotizacion.versiones[0];
    if (!version || version.detalles.length === 0) {
      throw Object.assign(new Error('Agrega al menos un servicio antes de enviar la cotización.'), { statusCode: 400 });
    }
    if (version.detalles.some((detalle) => detalle.precio_unit === null || detalle.precio_unit.lessThan(0))) {
      throw Object.assign(new Error('Cada servicio debe tener un precio unitario válido antes de enviar.'), { statusCode: 400 });
    }

    const sent = await tx.comercial_Cotizacion.update({
      where: { id_cotizacion },
      data: { estado: cotizacion.requiere_aprobacion ? 'enviada' : 'aprobada' },
      include: cotizacionInclude,
    });

    const envioExistente = await tx.portal_EnvioCotizacion.findFirst({
      where: {
        id_version: version.id_version,
        id_cliente: cotizacion.id_cliente,
      },
      select: { id_envio: true },
    });
    if (!envioExistente) {
      await tx.portal_EnvioCotizacion.create({
        data: {
          id_version: version.id_version,
          id_cliente: cotizacion.id_cliente,
          id_admin,
          estado: cotizacion.requiere_aprobacion ? 'enviada' : 'aprobada',
        },
      });
    }

    // Las cotizaciones creadas por el admin quedan aprobadas al enviarse.
    if (!cotizacion.requiere_aprobacion) {
      await asegurarOrdenServicioEInforme(tx, version.id_version, id_admin);
    }

    if (cotizacion.id_solicitud) {
      await tx.comercial_SolicitudCotizacion.update({
        where: { id_solicitud: cotizacion.id_solicitud },
        data: { estado: 'cotizada' },
      });
    }
    return sent;
  });

export const deleteCotizacion = async (id_cotizacion: string) =>
  prisma.$transaction(async (tx) => {
    const cotizacion = await tx.comercial_Cotizacion.findUnique({
      where: { id_cotizacion },
      include: {
        versiones: {
          include: {
            detalles: { select: { id_detalle: true } },
            cargos_adicionales: { select: { id_cargo_adicional: true } },
            ordenes_servicio: { select: { id_orden_servicio: true } },
            predicciones_ml: { select: { id_prediccion: true } },
            envios: { select: { id_envio: true } },
          },
        },
      },
    });
    if (!cotizacion) throw Object.assign(new Error('La cotización no existe.'), { statusCode: 404 });
    if (cotizacion.versiones.some((version) => version.ordenes_servicio.length > 0)) {
      throw Object.assign(new Error('No se puede eliminar: la cotización tiene órdenes de servicio asociadas.'), { statusCode: 409 });
    }

    const versionIds = cotizacion.versiones.map((version) => version.id_version);
    const detalleIds = cotizacion.versiones.flatMap((version) => version.detalles.map((detalle) => detalle.id_detalle));
    const cargoAdicionalIds = cotizacion.versiones.flatMap((version) =>
      version.cargos_adicionales.map((cargo) => cargo.id_cargo_adicional)
    );
    const prediccionIds = cotizacion.versiones.flatMap((version) => version.predicciones_ml.map((item) => item.id_prediccion));
    const envioIds = cotizacion.versiones.flatMap((version) => version.envios.map((envio) => envio.id_envio));

    if (envioIds.length > 0) {
      await tx.portal_RespuestaClienteCotizacion.deleteMany({ where: { id_envio: { in: envioIds } } });
      await tx.portal_EnvioCotizacion.deleteMany({ where: { id_envio: { in: envioIds } } });
    }
    if (prediccionIds.length > 0) {
      await tx.comercial_ComponenteCostoCotizacion.updateMany({
        where: { id_prediccion: { in: prediccionIds } },
        data: { id_prediccion: null },
      });
      await tx.ml_RecomendacionReposicion.deleteMany({ where: { id_prediccion: { in: prediccionIds } } });
      await tx.ml_EvaluacionPrediccion.deleteMany({ where: { id_prediccion: { in: prediccionIds } } });
      await tx.ml_Prediccion.deleteMany({ where: { id_prediccion: { in: prediccionIds } } });
    }
    if (detalleIds.length > 0) {
      await tx.laboratorio_AnalisisProgramado.updateMany({
        where: { id_detalle_cotizacion: { in: detalleIds } },
        data: { id_detalle_cotizacion: null },
      });
      await tx.comercial_ParametroOfertado.deleteMany({ where: { id_detalle: { in: detalleIds } } });
      await tx.comercial_ComponenteCostoCotizacion.deleteMany({ where: { id_detalle: { in: detalleIds } } });
      await tx.comercial_CotizacionDetalle.deleteMany({ where: { id_detalle: { in: detalleIds } } });
    }
    if (cargoAdicionalIds.length > 0) {
      await tx.comercial_CargoAdicionalCotizacion.deleteMany({
        where: { id_cargo_adicional: { in: cargoAdicionalIds } },
      });
    }
    if (versionIds.length > 0) {
      await tx.comercial_CondicionVersionCotizacion.deleteMany({ where: { id_version: { in: versionIds } } });
      await tx.comercial_EntregableOfertado.deleteMany({ where: { id_version: { in: versionIds } } });
      await tx.datos_DocumentoCotizacionHistorica.updateMany({
        where: { id_version: { in: versionIds } },
        data: { id_version: null },
      });
      await tx.comercial_CotizacionVersion.deleteMany({ where: { id_version: { in: versionIds } } });
    }

    await tx.datos_DocumentoCotizacionHistorica.updateMany({
      where: { id_cotizacion },
      data: { id_cotizacion: null },
    });
    const deleted = await tx.comercial_Cotizacion.delete({ where: { id_cotizacion } });

    if (cotizacion.id_solicitud) {
      await tx.comercial_SolicitudCotizacion.update({
        where: { id_solicitud: cotizacion.id_solicitud },
        data: { estado: 'pendiente' },
      });
    }

    return deleted;
  });
