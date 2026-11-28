import apiClient from './client';
import type { AnalisisProgramado, Informe, Muestra, ParametroAnalitico, ResultadoInforme } from '../types/laboratorio';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const laboratorioApi = {
  getResumen: async (): Promise<{ parametros: number; muestras: number; analisis: number; informes: number; resultados: number; total_registros: number }> => {
    const { data } = await apiClient.get<ApiResponse<{ parametros: number; muestras: number; analisis: number; informes: number; resultados: number; total_registros: number }>>('/laboratorio/resumen');
    return data.data;
  },

  getParametros: async (): Promise<ParametroAnalitico[]> => {
    const { data } = await apiClient.get<ApiResponse<ParametroAnalitico[]>>('/laboratorio/parametros');
    return data.data;
  },
  createParametro: async (payload: Partial<ParametroAnalitico>): Promise<ParametroAnalitico> => {
    const { data } = await apiClient.post<ApiResponse<ParametroAnalitico>>('/laboratorio/parametros', payload);
    return data.data;
  },
  updateParametro: async (id: string, payload: Partial<ParametroAnalitico>): Promise<ParametroAnalitico> => {
    const { data } = await apiClient.put<ApiResponse<ParametroAnalitico>>(`/laboratorio/parametros/${id}`, payload);
    return data.data;
  },
  deleteParametro: async (id: string): Promise<ParametroAnalitico> => {
    const { data } = await apiClient.delete<ApiResponse<ParametroAnalitico>>(`/laboratorio/parametros/${id}`);
    return data.data;
  },

  getMuestras: async (): Promise<Muestra[]> => {
    const { data } = await apiClient.get<ApiResponse<Muestra[]>>('/laboratorio/muestras');
    return data.data;
  },
  createMuestra: async (payload: Partial<Muestra>): Promise<Muestra> => {
    const { data } = await apiClient.post<ApiResponse<Muestra>>('/laboratorio/muestras', payload);
    return data.data;
  },

  getAnalisis: async (): Promise<AnalisisProgramado[]> => {
    const { data } = await apiClient.get<ApiResponse<AnalisisProgramado[]>>('/laboratorio/analisis');
    return data.data;
  },
  createAnalisis: async (payload: Partial<AnalisisProgramado>): Promise<AnalisisProgramado> => {
    const { data } = await apiClient.post<ApiResponse<AnalisisProgramado>>('/laboratorio/analisis', payload);
    return data.data;
  },

  getInformes: async (): Promise<Informe[]> => {
    const { data } = await apiClient.get<ApiResponse<Informe[]>>('/laboratorio/informes');
    return data.data;
  },
  generateMissingApprovedReports: async (): Promise<{ created: number }> => {
    const { data } = await apiClient.post<ApiResponse<{ created: number }>>('/laboratorio/informes/generar-pendientes');
    return data.data;
  },
  createInforme: async (payload: Partial<Informe>): Promise<Informe> => {
    const { data } = await apiClient.post<ApiResponse<Informe>>('/laboratorio/informes', payload);
    return data.data;
  },
  updateInforme: async (id: string, payload: Partial<Informe>): Promise<Informe> => {
    const { data } = await apiClient.put<ApiResponse<Informe>>(`/laboratorio/informes/${id}`, payload);
    return data.data;
  },

  getResultados: async (): Promise<ResultadoInforme[]> => {
    const { data } = await apiClient.get<ApiResponse<ResultadoInforme[]>>('/laboratorio/resultados');
    return data.data;
  },
  createResultado: async (payload: Partial<ResultadoInforme>): Promise<ResultadoInforme> => {
    const { data } = await apiClient.post<ApiResponse<ResultadoInforme>>('/laboratorio/resultados', payload);
    return data.data;
  },
  updateResultado: async (id: string, payload: Partial<ResultadoInforme>): Promise<ResultadoInforme> => {
    const { data } = await apiClient.put<ApiResponse<ResultadoInforme>>(`/laboratorio/resultados/${id}`, payload);
    return data.data;
  },
};
