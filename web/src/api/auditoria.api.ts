import apiClient from './client';
import type { AuditoriaEvento } from '../types/auditoria';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const auditoriaApi = {
  getResumen: async (): Promise<{ totalEventos: number; accionesRecientes: Array<{ id_evento: string; accion: string; tabla?: string | null; correo_admin?: string | null; creado_en: string }> }> => {
    const { data } = await apiClient.get<ApiResponse<{ totalEventos: number; accionesRecientes: Array<{ id_evento: string; accion: string; tabla?: string | null; correo_admin?: string | null; creado_en: string }> }>>('/auditoria/resumen');
    return data.data;
  },

  getEventos: async (): Promise<AuditoriaEvento[]> => {
    const { data } = await apiClient.get<ApiResponse<AuditoriaEvento[]>>('/auditoria');
    return data.data;
  },

  createEvento: async (payload: Partial<AuditoriaEvento>): Promise<AuditoriaEvento> => {
    const { data } = await apiClient.post<ApiResponse<AuditoriaEvento>>('/auditoria', payload);
    return data.data;
  },
};
