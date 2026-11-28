import type { Cotizacion, CotizacionVersion } from './comercial';

export interface ParametroAnalitico {
  id_parametro: string;
  codigo: string;
  nombre: string;
  unidad?: string | null;
  metodo?: string | null;
  activo: boolean;
  creado_en: string;
}

export interface Muestra {
  id_muestra: string;
  codigo: string;
  id_orden_servicio: string;
  descripcion?: string | null;
  fecha_recepcion: string;
  estado: string;
  orden_servicio?: { id_orden_servicio: string; codigo: string };
}

export interface AnalisisProgramado {
  id_analisis: string;
  id_orden_servicio: string;
  id_muestra: string;
  id_parametro: string;
  id_detalle_cotizacion?: string | null;
  estado: string;
  fecha_programada?: string | null;
  muestra?: { id_muestra: string; codigo: string };
  parametro?: { id_parametro: string; codigo: string; nombre: string };
}

export interface Informe {
  id_informe: string;
  codigo: string;
  id_orden_servicio: string;
  estado: string;
  id_admin_editor: string;
  creado_en: string;
  admin_editor?: { id_admin: string; correo: string };
  orden_servicio?: {
    codigo: string;
    version_cotizacion?: {
      id_version: string;
      numero_version: number;
      cotizacion?: Omit<Cotizacion, 'versiones'>;
      detalles: CotizacionVersion['detalles'];
      cargos_adicionales?: CotizacionVersion['cargos_adicionales'];
      predicciones_ml?: CotizacionVersion['predicciones_ml'];
    };
  };
  resultados?: ResultadoInforme[];
}

export interface ResultadoInforme {
  id_resultado: string;
  id_informe: string;
  id_muestra: string;
  id_analisis_programado: string;
  valor_resultado?: string | null;
  conforme?: boolean | null;
  observaciones?: string | null;
  creado_en: string;
  informe?: { id_informe: string; codigo: string; estado: string };
  muestra?: { id_muestra: string; codigo: string };
  analisis_programado?: {
    id_analisis: string;
    parametro?: { nombre: string; unidad?: string | null };
  };
}
