import prisma from '../../config/prisma';

export type ProveedorCreateInput = {
  razon_social: string;
  correo?: string | null;
  telefono?: string | null;
  ruc?: string | null;
  activo?: boolean;
};

export type ProveedorUpdateInput = Partial<ProveedorCreateInput>;

export type RequerimientoDetalleInput = {
  id_item: string;
  cantidad_solicitada: number;
  unidad?: string | null;
};

export type RequerimientoCreateInput = {
  codigo: string;
  id_admin_solicitante: string;
  descripcion?: string | null;
  estado?: string;
  detalles: RequerimientoDetalleInput[];
};

export type OrdenCompraDetalleInput = {
  id_item: string;
  cantidad: number;
  precio_unit?: number | null;
};

export type OrdenCompraCreateInput = {
  codigo: string;
  id_proveedor: string;
  id_requerimiento?: string | null;
  estado?: string;
  fecha_entrega_est?: string | Date | null;
  detalles: OrdenCompraDetalleInput[];
};

export type RecepcionDetalleInput = {
  id_orden_compra_detalle: string;
  cantidad_recibida: number;
};

export type RecepcionCreateInput = {
  id_orden_compra: string;
  id_almacen: string;
  id_admin: string;
  observaciones?: string | null;
  detalles: RecepcionDetalleInput[];
};

const normalizeText = (value?: string | null): string | null => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const listProveedores = async () =>
  prisma.compras_Proveedor.findMany({
    orderBy: { razon_social: 'asc' },
  });

export const getProveedorById = async (id_proveedor: string) =>
  prisma.compras_Proveedor.findUnique({ where: { id_proveedor } });

export const createProveedor = async (data: ProveedorCreateInput) =>
  prisma.compras_Proveedor.create({
    data: {
      razon_social: data.razon_social.trim(),
      correo: normalizeText(data.correo),
      telefono: normalizeText(data.telefono),
      ruc: normalizeText(data.ruc),
      activo: data.activo ?? true,
    },
  });

export const updateProveedor = async (id_proveedor: string, data: ProveedorUpdateInput) =>
  prisma.compras_Proveedor.update({
    where: { id_proveedor },
    data: {
      ...(data.razon_social !== undefined && { razon_social: data.razon_social.trim() }),
      ...(data.correo !== undefined && { correo: normalizeText(data.correo) }),
      ...(data.telefono !== undefined && { telefono: normalizeText(data.telefono) }),
      ...(data.ruc !== undefined && { ruc: normalizeText(data.ruc) }),
      ...(data.activo !== undefined && { activo: data.activo }),
    },
  });

export const deleteProveedor = async (id_proveedor: string) =>
  prisma.compras_Proveedor.update({
    where: { id_proveedor },
    data: { activo: false },
  });

export const listRequerimientos = async () =>
  prisma.compras_Requerimiento.findMany({
    include: {
      detalles: { include: { item: true } },
      admin_solicitante: { select: { id_admin: true, correo: true } },
    },
    orderBy: { creado_en: 'desc' },
  });

export const createRequerimiento = async (data: RequerimientoCreateInput) =>
  prisma.compras_Requerimiento.create({
    data: {
      codigo: data.codigo.trim(),
      id_admin_solicitante: data.id_admin_solicitante,
      descripcion: normalizeText(data.descripcion),
      estado: data.estado ?? 'pendiente',
      detalles: {
        create: data.detalles.map((detalle) => ({
          id_item: detalle.id_item,
          cantidad_solicitada: Number(detalle.cantidad_solicitada),
          unidad: normalizeText(detalle.unidad),
        })),
      },
    },
    include: {
      detalles: { include: { item: true } },
      admin_solicitante: { select: { id_admin: true, correo: true } },
    },
  });

export const updateRequerimiento = async (id_requerimiento: string, data: Partial<RequerimientoCreateInput>) =>
  prisma.compras_Requerimiento.update({
    where: { id_requerimiento },
    data: {
      ...(data.codigo !== undefined && { codigo: data.codigo.trim() }),
      ...(data.id_admin_solicitante !== undefined && { id_admin_solicitante: data.id_admin_solicitante }),
      ...(data.descripcion !== undefined && { descripcion: normalizeText(data.descripcion) }),
      ...(data.estado !== undefined && { estado: data.estado }),
      ...(data.detalles && {
        detalles: {
          deleteMany: {},
          create: data.detalles.map((detalle) => ({
            id_item: detalle.id_item,
            cantidad_solicitada: Number(detalle.cantidad_solicitada),
            unidad: normalizeText(detalle.unidad),
          })),
        },
      }),
    },
    include: {
      detalles: { include: { item: true } },
      admin_solicitante: { select: { id_admin: true, correo: true } },
    },
  });

export const deleteRequerimiento = async (id_requerimiento: string) =>
  prisma.compras_Requerimiento.update({
    where: { id_requerimiento },
    data: { estado: 'cancelado' },
  });

export const listOrdenesCompra = async () =>
  prisma.compras_OrdenCompra.findMany({
    include: {
      proveedor: true,
      requerimiento: true,
      detalles: { include: { item: true } },
    },
    orderBy: { creado_en: 'desc' },
  });

export const createOrdenCompra = async (data: OrdenCompraCreateInput) =>
  prisma.compras_OrdenCompra.create({
    data: {
      codigo: data.codigo.trim(),
      id_proveedor: data.id_proveedor,
      id_requerimiento: data.id_requerimiento ?? null,
      estado: data.estado ?? 'pendiente',
      fecha_entrega_est: data.fecha_entrega_est ? new Date(data.fecha_entrega_est) : null,
      detalles: {
        create: data.detalles.map((detalle) => ({
          id_item: detalle.id_item,
          cantidad: Number(detalle.cantidad),
          precio_unit: detalle.precio_unit !== undefined && detalle.precio_unit !== null ? Number(detalle.precio_unit) : null,
        })),
      },
    },
    include: {
      proveedor: true,
      requerimiento: true,
      detalles: { include: { item: true } },
    },
  });

export const updateOrdenCompra = async (id_orden_compra: string, data: Partial<OrdenCompraCreateInput>) =>
  prisma.compras_OrdenCompra.update({
    where: { id_orden_compra },
    data: {
      ...(data.codigo !== undefined && { codigo: data.codigo.trim() }),
      ...(data.id_proveedor !== undefined && { id_proveedor: data.id_proveedor }),
      ...(data.id_requerimiento !== undefined && { id_requerimiento: data.id_requerimiento ?? null }),
      ...(data.estado !== undefined && { estado: data.estado }),
      ...(data.fecha_entrega_est !== undefined && {
        fecha_entrega_est: data.fecha_entrega_est ? new Date(data.fecha_entrega_est) : null,
      }),
      ...(data.detalles && {
        detalles: {
          deleteMany: {},
          create: data.detalles.map((detalle) => ({
            id_item: detalle.id_item,
            cantidad: Number(detalle.cantidad),
            precio_unit: detalle.precio_unit !== undefined && detalle.precio_unit !== null ? Number(detalle.precio_unit) : null,
          })),
        },
      }),
    },
    include: {
      proveedor: true,
      requerimiento: true,
      detalles: { include: { item: true } },
    },
  });

export const deleteOrdenCompra = async (id_orden_compra: string) =>
  prisma.compras_OrdenCompra.update({
    where: { id_orden_compra },
    data: { estado: 'cancelada' },
  });

export const listRecepciones = async () =>
  prisma.compras_Recepcion.findMany({
    include: {
      orden_compra: { include: { proveedor: true } },
      detalles: { include: { lote: true, orden_compra_detalle: { include: { item: true } } } },
    },
    orderBy: { fecha_recepcion: 'desc' },
  });

export const createRecepcion = async (data: RecepcionCreateInput) => {
  const recepcion = await prisma.compras_Recepcion.create({
    data: {
      id_orden_compra: data.id_orden_compra,
      observaciones: normalizeText(data.observaciones),
      detalles: {
        create: await Promise.all(
          data.detalles.map(async (detalle) => {
            const ordenDetalle = await prisma.compras_OrdenCompraDetalle.findUnique({
              where: { id_orden_compra_detalle: detalle.id_orden_compra_detalle },
              include: { item: true },
            });

            if (!ordenDetalle) {
              throw new Error('Detalle de compra no encontrado.');
            }

            const lote = await prisma.inventario_Lote.create({
              data: {
                id_item: ordenDetalle.id_item,
                codigo_lote: `RC-${Date.now()}`,
                cantidad: Number(detalle.cantidad_recibida),
                fecha_venc: null,
              },
            });

            await prisma.inventario_Movimiento.create({
              data: {
                id_almacen: data.id_almacen,
                id_lote: lote.id_lote,
                id_admin: data.id_admin,
                tipo: 'entrada',
                cantidad: Number(detalle.cantidad_recibida),
                referencia: `Recepción ${data.id_orden_compra}`,
              },
            });

            return {
              id_orden_compra_detalle: detalle.id_orden_compra_detalle,
              id_lote: lote.id_lote,
              cantidad_recibida: Number(detalle.cantidad_recibida),
            };
          })
        ),
      },
    },
    include: {
      orden_compra: { include: { proveedor: true } },
      detalles: { include: { lote: true, orden_compra_detalle: { include: { item: true } } } },
    },
  });

  return recepcion;
};
