export interface Proveedor {
  id_proveedor: string;
  razon_social: string;
  correo?: string | null;
  telefono?: string | null;
  ruc?: string | null;
  activo: boolean;
  creado_en: string;
}

export interface RequerimientoDetalle {
  id_requerimiento_detalle: string;
  id_requerimiento: string;
  id_item: string;
  cantidad_solicitada: number;
  unidad?: string | null;
  item?: { id_item: string; codigo: string; nombre: string };
}

export interface Requerimiento {
  id_requerimiento: string;
  codigo: string;
  estado: string;
  id_admin_solicitante: string;
  descripcion?: string | null;
  creado_en: string;
  admin_solicitante?: { id_admin: string; correo: string };
  detalles?: RequerimientoDetalle[];
}

export interface OrdenCompraDetalle {
  id_orden_compra_detalle: string;
  id_orden_compra: string;
  id_item: string;
  cantidad: number;
  precio_unit?: number | null;
  item?: { id_item: string; codigo: string; nombre: string };
}

export interface OrdenCompra {
  id_orden_compra: string;
  codigo: string;
  id_proveedor: string;
  id_requerimiento?: string | null;
  estado: string;
  fecha_entrega_est?: string | null;
  proveedor?: Proveedor;
  requerimiento?: Requerimiento;
  detalles?: OrdenCompraDetalle[];
}

export interface RecepcionDetalle {
  id_recepcion_detalle: string;
  id_recepcion: string;
  id_orden_compra_detalle: string;
  id_lote: string;
  cantidad_recibida: number;
  lote?: { id_lote: string; codigo_lote?: string | null; cantidad: number };
  orden_compra_detalle?: OrdenCompraDetalle;
}

export interface Recepcion {
  id_recepcion: string;
  id_orden_compra: string;
  fecha_recepcion: string;
  observaciones?: string | null;
  orden_compra?: OrdenCompra;
  detalles?: RecepcionDetalle[];
}

export interface ProveedorFormValues {
  razon_social: string;
  correo: string;
  telefono: string;
  ruc: string;
}

export interface RequerimientoFormValues {
  codigo: string;
  id_admin_solicitante: string;
  descripcion: string;
  detalles: Array<{
    id_item: string;
    cantidad_solicitada: string;
    unidad: string;
  }>;
}

export interface OrdenCompraFormValues {
  codigo: string;
  id_proveedor: string;
  id_requerimiento: string;
  fecha_entrega_est: string;
  detalles: Array<{
    id_item: string;
    cantidad: string;
    precio_unit: string;
  }>;
}

export interface RequerimientoInput {
  codigo: string;
  id_admin_solicitante: string;
  descripcion?: string;
  detalles: Array<{ id_item: string; cantidad_solicitada: number; unidad?: string }>;
}

export interface OrdenCompraInput {
  codigo: string;
  id_proveedor: string;
  id_requerimiento?: string;
  fecha_entrega_est?: string;
  detalles: Array<{ id_item: string; cantidad: number; precio_unit?: number }>;
}

export interface RecepcionInput {
  id_orden_compra: string;
  id_almacen: string;
  observaciones?: string;
  detalles: Array<{ id_orden_compra_detalle: string; cantidad_recibida: number }>;
}

export interface RecepcionFormValues {
  id_orden_compra: string;
  id_almacen: string;
  observaciones: string;
  detalles: Array<{
    id_orden_compra_detalle: string;
    cantidad_recibida: string;
  }>;
}
