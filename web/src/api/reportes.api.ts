import apiClient from './client';
import type { ConsultaGuardada, IndicadorHistorico, ReporteGenerado } from '../types/reportes';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const reportesApi = {
  getResumen: async (): Promise<{ reportes: number; indicadores: number; consultas: number; total: number }> => {
    const { data } = await apiClient.get<ApiResponse<{ reportes: number; indicadores: number; consultas: number; total: number }>>('/reportes/resumen');
    return data.data;
  },

  getReportes: async (): Promise<ReporteGenerado[]> => {
    const { data } = await apiClient.get<ApiResponse<ReporteGenerado[]>>('/reportes/reportes');
    return data.data;
  },

  createReporte: async (payload: Partial<ReporteGenerado>): Promise<ReporteGenerado> => {
    const { data } = await apiClient.post<ApiResponse<ReporteGenerado>>('/reportes/reportes', payload);
    return data.data;
  },

  getIndicadores: async (): Promise<IndicadorHistorico[]> => {
    const { data } = await apiClient.get<ApiResponse<IndicadorHistorico[]>>('/reportes/indicadores');
    return data.data;
  },

  createIndicador: async (payload: Partial<IndicadorHistorico>): Promise<IndicadorHistorico> => {
    const { data } = await apiClient.post<ApiResponse<IndicadorHistorico>>('/reportes/indicadores', payload);
    return data.data;
  },

  getConsultas: async (): Promise<ConsultaGuardada[]> => {
    const { data } = await apiClient.get<ApiResponse<ConsultaGuardada[]>>('/reportes/consultas');
    return data.data;
  },

  createConsulta: async (payload: Partial<ConsultaGuardada>): Promise<ConsultaGuardada> => {
    const { data } = await apiClient.post<ApiResponse<ConsultaGuardada>>('/reportes/consultas', payload);
    return data.data;
  },
};
