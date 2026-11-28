import apiClient from './client';
import type { DocumentoHistorico, FuenteRecopilacion, LoteRecopilacion, RegistroRecopilado } from '../types/datos';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const datosApi = {
  getResumen: async (): Promise<{ fuentes: number; lotes: number; registros: number; documentos: number; total: number }> => {
    const { data } = await apiClient.get<ApiResponse<{ fuentes: number; lotes: number; registros: number; documentos: number; total: number }>>('/datos/resumen');
    return data.data;
  },

  getFuentes: async (): Promise<FuenteRecopilacion[]> => {
    const { data } = await apiClient.get<ApiResponse<FuenteRecopilacion[]>>('/datos/fuentes');
    return data.data;
  },

  createFuente: async (payload: Partial<FuenteRecopilacion>): Promise<FuenteRecopilacion> => {
    const { data } = await apiClient.post<ApiResponse<FuenteRecopilacion>>('/datos/fuentes', payload);
    return data.data;
  },

  getLotes: async (): Promise<LoteRecopilacion[]> => {
    const { data } = await apiClient.get<ApiResponse<LoteRecopilacion[]>>('/datos/lotes');
    return data.data;
  },

  createLote: async (payload: Partial<LoteRecopilacion>): Promise<LoteRecopilacion> => {
    const { data } = await apiClient.post<ApiResponse<LoteRecopilacion>>('/datos/lotes', payload);
    return data.data;
  },

  getRegistros: async (): Promise<RegistroRecopilado[]> => {
    const { data } = await apiClient.get<ApiResponse<RegistroRecopilado[]>>('/datos/registros');
    return data.data;
  },

  createRegistro: async (payload: Partial<RegistroRecopilado>): Promise<RegistroRecopilado> => {
    const { data } = await apiClient.post<ApiResponse<RegistroRecopilado>>('/datos/registros', payload);
    return data.data;
  },

  getDocumentos: async (): Promise<DocumentoHistorico[]> => {
    const { data } = await apiClient.get<ApiResponse<DocumentoHistorico[]>>('/datos/documentos');
    return data.data;
  },

  createDocumento: async (payload: Partial<DocumentoHistorico>): Promise<DocumentoHistorico> => {
    const { data } = await apiClient.post<ApiResponse<DocumentoHistorico>>('/datos/documentos', payload);
    return data.data;
  },

  getCotizacionesHistoricas: async (): Promise<{
    por_anio: Record<string, { archivo: string; formato: string; url_ver: string; url_descargar: string }[]>;
    total: number;
  }> => {
    const { data } = await apiClient.get<ApiResponse<{
      por_anio: Record<string, { archivo: string; formato: string; url_ver: string; url_descargar: string }[]>;
      total: number;
    }>>('/datos/cotizaciones-historicas');
    return data.data;
  },

  urlPDF: (anio: string, archivo: string): string => {
    const token = localStorage.getItem('accessToken') ?? '';
    return `${apiClient.defaults.baseURL}/datos/cotizaciones-historicas/${anio}/${encodeURIComponent(archivo)}?token=${encodeURIComponent(token)}`;
  },

  urlDescarga: (anio: string, archivo: string): string => {
    const token = localStorage.getItem('accessToken') ?? '';
    return `${apiClient.defaults.baseURL}/datos/cotizaciones-historicas/${anio}/${encodeURIComponent(archivo)}/descargar?token=${encodeURIComponent(token)}`;
  },
};
