export interface Almacen {
  id_almacen: string;
  nombre: string;
  ubicacion?: string | null;
  activo: boolean;
  creado_en: string;
}

export interface Item {
  id_item: string;
  codigo: string;
  nombre: string;
  descripcion?: string | null;
  unidad?: string | null;
  stock_minimo?: number | null;
  activo: boolean;
  creado_en: string;
}

export interface Lote {
  id_lote: string;
  id_item: string;
  codigo_lote?: string | null;
  fecha_venc?: string | null;
  cantidad: number;
  creado_en: string;
  item?: Item;
}

export interface Movimiento {
  id_movimiento: string;
  id_almacen: string;
  id_lote: string;
  id_admin: string;
  tipo: 'entrada' | 'salida' | 'ajuste' | 'traslado';
  cantidad: number;
  referencia?: string | null;
  creado_en: string;
  almacen?: Almacen;
  lote?: Lote;
  admin?: { id_admin: string; correo: string };
}

export interface AlmacenFormValues {
  nombre: string;
  ubicacion: string;
}

export interface ItemFormValues {
  codigo: string;
  nombre: string;
  descripcion: string;
  unidad: string;
  stock_minimo: string;
}

export interface LoteFormValues {
  id_item: string;
  codigo_lote: string;
  fecha_venc: string;
  cantidad: string;
}

export interface MovimientoFormValues {
  id_almacen: string;
  id_lote: string;
  tipo: 'entrada' | 'salida' | 'ajuste' | 'traslado';
  cantidad: string;
  referencia: string;
}
