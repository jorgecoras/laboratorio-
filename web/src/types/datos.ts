export interface FuenteRecopilacion {
  id_fuente: string;
  nombre: string;
  tipo?: string | null;
  descripcion?: string | null;
  creado_en: string;
}

export interface LoteRecopilacion {
  id_lote_captura: string;
  id_fuente: string;
  estado: string;
  id_admin: string;
  creado_en: string;
  fuente?: FuenteRecopilacion;
  admin?: {
    id_admin: string;
    correo: string;
  };
}

export interface RegistroRecopilado {
  id_registro_captura: string;
  id_lote_captura: string;
  id_origen?: string | null;
  datos_raw?: Record<string, unknown> | null;
  procesado: boolean;
  creado_en: string;
  lote_captura?: LoteRecopilacion;
}

export interface DocumentoHistorico {
  id_documento: string;
  id_cotizacion?: string | null;
  id_version?: string | null;
  id_proveedor?: string | null;
  id_cliente?: string | null;
  revisado_por?: string | null;
  url_archivo?: string | null;
  descripcion?: string | null;
  creado_en: string;
}
