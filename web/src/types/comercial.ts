export interface Cliente {
  id_cliente: string;
  razon_social: string;
  correo: string;
  telefono?: string | null;
  direccion?: string | null;
  ruc?: string | null;
  activo: boolean;
  creado_en: string;
}

export interface TipoServicio {
  id_tipo_servicio: string;
  nombre: string;
  descripcion?: string | null;
  activo: boolean;
  creado_en: string;
}

export interface Servicio {
  id_servicio: string;
  id_tipo_servicio: string;
  codigo: string;
  nombre: string;
  descripcion?: string | null;
  precio_historico_unit?: number | string | null;
  cotizacion_historica?: string | null;
  fecha_precio_historico?: string | null;
  activo: boolean;
  creado_en: string;
  tipo_servicio?: TipoServicio;
}

export interface ClienteFormValues {
  razon_social: string;
  correo: string;
  telefono: string;
  direccion: string;
  ruc: string;
}

export interface TipoServicioFormValues {
  nombre: string;
  descripcion: string;
}

export interface ServicioFormValues {
  id_tipo_servicio: string;
  codigo: string;
  nombre: string;
  descripcion: string;
}

export interface Solicitud {
  id_solicitud: string;
  id_cliente: string;
  estado: string;
  descripcion?: string | null;
  creado_en: string;
  cliente: Cliente;
  detalles_ambientales: Array<{
    id_solicitud_detalle: string;
    tipo_muestra?: string | null;
    matriz_ambiental?: string | null;
    descripcion?: string | null;
  }>;
  ubicaciones_muestreo: Array<{
    id_ubicacion: string;
    nombre?: string | null;
    coordenadas?: string | null;
    descripcion?: string | null;
  }>;
}

export interface CotizacionDetalle {
  id_detalle: string;
  cantidad: number;
  precio_unit: number | string | null;
  servicio: Servicio;
}

export interface CargoAdicionalCotizacion {
  id_cargo_adicional: string;
  nombre: string;
  descripcion?: string | null;
  cantidad: number;
  precio_unit: number | string;
}

export interface CotizacionVersion {
  id_version: string;
  numero_version: number;
  notas?: string | null;
  detalles: CotizacionDetalle[];
  cargos_adicionales?: CargoAdicionalCotizacion[];
  entregables?: Array<{
    id_entregable?: string;
    descripcion: string;
    plazo_dias?: number | null;
  }>;
  predicciones_ml?: Array<{
    valor_predicho: number | string;
    modelo?: { nombre: string };
  }>;
}

export interface Cotizacion {
  id_cotizacion: string;
  codigo: string;
  estado: string;
  creado_en: string;
  cliente: Cliente;
  solicitud?: { id_solicitud: string; descripcion?: string | null } | null;
  versiones: CotizacionVersion[];
}

export interface SolicitudCreateInput {
  id_cliente: string;
  descripcion?: string;
  detalles_ambientales?: Array<{
    tipo_muestra?: string;
    matriz_ambiental?: string;
    descripcion?: string;
  }>;
  ubicaciones_muestreo?: Array<{
    nombre?: string;
    coordenadas?: string;
    descripcion?: string;
  }>;
}

export interface CotizacionCreateInput {
  id_cliente: string;
  id_solicitud?: string;
  detalles: Array<{
    id_servicio: string;
    cantidad: number;
    precio_unit: number;
  }>;
}

export type MatrizEnsayoInput = 'AGUA' | 'AIRE' | 'SUELO' | 'RUIDO';

export interface CotizacionManualLinea {
  codigo: string;
  matriz: MatrizEnsayoInput;
  nombre: string;
  metodo?: string | null;
  acreditacion?: string | null;
  cantidad: number;
  precio_unit: number;
}

export interface CotizacionManualInput {
  id_cliente: string;
  id_solicitud?: string | null;
  notas?: string;
  plazo_dias?: number;
  lineas: CotizacionManualLinea[];
  cargos?: Array<{
    nombre: string;
    descripcion?: string;
    cantidad: number;
    precio_unit: number;
  }>;
}
