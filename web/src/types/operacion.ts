export interface OrdenServicio {
  id_orden_servicio: string;
  codigo: string;
  id_version_cotizacion: string;
  estado: string;
  fecha_inicio?: string | null;
  fecha_fin_estimada?: string | null;
  fecha_fin_real?: string | null;
  creado_en: string;
  version_cotizacion?: { id_version: string; codigo?: string };
  costos_reales?: CostoReal[];
}

export interface CostoReal {
  id_costo_real: string;
  id_orden_servicio: string;
  concepto: string;
  monto: number;
  fecha: string;
}
