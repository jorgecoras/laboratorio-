import apiClient from './client';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const dashboardApi = {
  getOverview: async () => {
    const [portal, operacion, laboratorio, ml, auditoria, reportes, datos] = await Promise.all([
      apiClient.get<ApiResponse<{ cotizaciones: number; respuestas: number; mensajes: number; entregas: number; total: number }>>('/portal/resumen').then((res) => res.data.data).catch(() => ({ cotizaciones: 0, respuestas: 0, mensajes: 0, entregas: 0, total: 0 })),
      apiClient.get<ApiResponse<{ total: number; ordenes: number; costos: number }>>('/operacion/resumen').then((res) => res.data.data).catch(() => ({ total: 0, ordenes: 0, costos: 0 })),
      apiClient.get<ApiResponse<{ parametros: number; muestras: number; analisis: number; informes: number; resultados: number; total_registros: number }>>('/laboratorio/resumen').then((res) => res.data.data).catch(() => ({ parametros: 0, muestras: 0, analisis: 0, informes: 0, resultados: 0, total_registros: 0 })),
      apiClient.get<ApiResponse<{ datasets: number; modelos: number; predicciones: number; recomendaciones: number; total: number }>>('/ml/resumen').then((res) => res.data.data).catch(() => ({ datasets: 0, modelos: 0, predicciones: 0, recomendaciones: 0, total: 0 })),
      apiClient.get<ApiResponse<{ totalEventos: number; accionesRecientes: Array<{ id_evento: string; accion: string; tabla?: string | null; correo_admin?: string | null; creado_en: string }> }>>('/auditoria/resumen').then((res) => res.data.data).catch(() => ({ totalEventos: 0, accionesRecientes: [] })),
      apiClient.get<ApiResponse<{ reportes: number; indicadores: number; consultas: number; total: number }>>('/reportes/resumen').then((res) => res.data.data).catch(() => ({ reportes: 0, indicadores: 0, consultas: 0, total: 0 })),
      apiClient.get<ApiResponse<{ fuentes: number; lotes: number; registros: number; documentos: number; total: number }>>('/datos/resumen').then((res) => res.data.data).catch(() => ({ fuentes: 0, lotes: 0, registros: 0, documentos: 0, total: 0 })),
    ]);

    return {
      portal,
      operacion,
      laboratorio,
      ml,
      auditoria,
      reportes,
      datos,
    };
  },
};
