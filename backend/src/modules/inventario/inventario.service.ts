import prisma from '../../config/prisma';

export type AlmacenCreateInput = {
  nombre: string;
  ubicacion?: string | null;
  activo?: boolean;
};

export type AlmacenUpdateInput = Partial<AlmacenCreateInput>;

export type ItemCreateInput = {
  codigo: string;
  nombre: string;
  descripcion?: string | null;
  unidad?: string | null;
  stock_minimo?: number | null;
  activo?: boolean;
};

export type ItemUpdateInput = Partial<ItemCreateInput>;

export type LoteCreateInput = {
  id_item: string;
  codigo_lote?: string | null;
  fecha_venc?: string | Date | null;
  cantidad?: number;
};

export type MovimientoCreateInput = {
  id_almacen: string;
  id_lote: string;
  id_admin: string;
  tipo: 'entrada' | 'salida' | 'ajuste' | 'traslado';
  cantidad: number;
  referencia?: string | null;
};

const normalizeText = (value?: string | null): string | null => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const listAlmacenes = async () =>
  prisma.inventario_Almacen.findMany({
    orderBy: { nombre: 'asc' },
  });

export const getAlmacenById = async (id_almacen: string) =>
  prisma.inventario_Almacen.findUnique({ where: { id_almacen } });

export const createAlmacen = async (data: AlmacenCreateInput) =>
  prisma.inventario_Almacen.create({
    data: {
      nombre: data.nombre.trim(),
      ubicacion: normalizeText(data.ubicacion),
      activo: data.activo ?? true,
    },
  });

export const updateAlmacen = async (id_almacen: string, data: AlmacenUpdateInput) =>
  prisma.inventario_Almacen.update({
    where: { id_almacen },
    data: {
      ...(data.nombre !== undefined && { nombre: data.nombre.trim() }),
      ...(data.ubicacion !== undefined && { ubicacion: normalizeText(data.ubicacion) }),
      ...(data.activo !== undefined && { activo: data.activo }),
    },
  });

export const deleteAlmacen = async (id_almacen: string) =>
  prisma.inventario_Almacen.update({
    where: { id_almacen },
    data: { activo: false },
  });

export const listItems = async () =>
  prisma.inventario_Item.findMany({
    orderBy: { nombre: 'asc' },
  });

export const getItemById = async (id_item: string) =>
  prisma.inventario_Item.findUnique({ where: { id_item } });

export const createItem = async (data: ItemCreateInput) =>
  prisma.inventario_Item.create({
    data: {
      codigo: data.codigo.trim(),
      nombre: data.nombre.trim(),
      descripcion: normalizeText(data.descripcion),
      unidad: normalizeText(data.unidad),
      stock_minimo: data.stock_minimo !== undefined && data.stock_minimo !== null ? Number(data.stock_minimo) : null,
      activo: data.activo ?? true,
    },
  });

export const updateItem = async (id_item: string, data: ItemUpdateInput) =>
  prisma.inventario_Item.update({
    where: { id_item },
    data: {
      ...(data.codigo !== undefined && { codigo: data.codigo.trim() }),
      ...(data.nombre !== undefined && { nombre: data.nombre.trim() }),
      ...(data.descripcion !== undefined && { descripcion: normalizeText(data.descripcion) }),
      ...(data.unidad !== undefined && { unidad: normalizeText(data.unidad) }),
      ...(data.stock_minimo !== undefined && { stock_minimo: Number(data.stock_minimo) }),
      ...(data.activo !== undefined && { activo: data.activo }),
    },
  });

export const deleteItem = async (id_item: string) =>
  prisma.inventario_Item.update({
    where: { id_item },
    data: { activo: false },
  });

export const listLotes = async () =>
  prisma.inventario_Lote.findMany({
    include: { item: true },
    orderBy: { creado_en: 'desc' },
  });

export const createLote = async (data: LoteCreateInput) =>
  prisma.inventario_Lote.create({
    data: {
      id_item: data.id_item,
      codigo_lote: normalizeText(data.codigo_lote),
      fecha_venc: data.fecha_venc ? new Date(data.fecha_venc) : null,
      cantidad: Number(data.cantidad ?? 0),
    },
    include: { item: true },
  });

export const listMovimientos = async () =>
  prisma.inventario_Movimiento.findMany({
    include: {
      almacen: true,
      lote: { include: { item: true } },
      admin: { select: { id_admin: true, correo: true } },
    },
    orderBy: { creado_en: 'desc' },
  });

export const createMovimiento = async (data: MovimientoCreateInput) =>
  prisma.inventario_Movimiento.create({
    data: {
      id_almacen: data.id_almacen,
      id_lote: data.id_lote,
      id_admin: data.id_admin,
      tipo: data.tipo,
      cantidad: Number(data.cantidad),
      referencia: normalizeText(data.referencia),
    },
    include: {
      almacen: true,
      lote: { include: { item: true } },
      admin: { select: { id_admin: true, correo: true } },
    },
  });
