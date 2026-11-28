export interface ReporteGenerado {
  id_reporte: string;
  id_admin: string;
  tipo: string;
  parametros?: Record<string, unknown> | null;
  url_archivo?: string | null;
  creado_en: string;
  admin?: {
    id_admin: string;
    correo: string;
  };
}

export interface IndicadorHistorico {
  id_indicador: string;
  nombre: string;
  valor: number | string;
  periodo: string;
  fecha: string;
}

export interface ConsultaGuardada {
  id_consulta_guardada: string;
  id_admin: string;
  nombre: string;
  query_json: Record<string, unknown>;
  creado_en: string;
  admin?: {
    id_admin: string;
    correo: string;
  };
}
