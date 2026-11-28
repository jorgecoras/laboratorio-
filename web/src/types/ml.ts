export interface Dataset {
  id_dataset: string;
  codigo: string;
  nombre: string;
  descripcion?: string | null;
  creado_en: string;
}

export interface ModeloML {
  id_modelo: string;
  id_dataset: string;
  nombre: string;
  tipo: string;
  estado: string;
  version?: string | null;
  creado_en: string;
  dataset?: { id_dataset: string; nombre: string };
}

export interface PrediccionML {
  id_prediccion: string;
  id_modelo: string;
  id_version_cotizacion?: string | null;
  id_item?: string | null;
  valor_predicho: number;
  confianza?: number | null;
  features_usadas?: Record<string, unknown> | null;
  creado_en: string;
  modelo?: { id_modelo: string; nombre: string };
}

export interface RecomendacionReposicion {
  id_recomendacion: string;
  id_prediccion: string;
  id_item: string;
  id_almacen: string;
  cantidad_sugerida: number;
  estado: string;
  id_admin_revisor?: string | null;
  id_requerimiento?: string | null;
  creado_en: string;
  item?: { id_item: string; nombre: string };
  almacen?: { id_almacen: string; nombre: string };
}
