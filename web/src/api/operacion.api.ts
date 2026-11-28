import apiClient from './client';
import type { CostoReal, OrdenServicio } from '../types/operacion';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const operacionApi = {
  getResumen: async (): Promise<{ total: number; ordenes: number; costos: number }> => {
    const { data } = await apiClient.get<ApiResponse<{ total: number; ordenes: number; costos: number }>>('/operacion/resumen');
    return data.data;
  },

  getOrdenesServicio: async (): Promise<OrdenServicio[]> => {
    const { data } = await apiClient.get<ApiResponse<OrdenServicio[]>>('/operacion');
    return data.data;
  },

  createOrdenServicio: async (payload: Partial<OrdenServicio>): Promise<OrdenServicio> => {
    const { data } = await apiClient.post<ApiResponse<OrdenServicio>>('/operacion', payload);
    return data.data;
  },

  updateOrdenServicio: async (id: string, payload: Partial<OrdenServicio>): Promise<OrdenServicio> => {
    const { data } = await apiClient.put<ApiResponse<OrdenServicio>>(`/operacion/${id}`, payload);
    return data.data;
  },

  deleteOrdenServicio: async (id: string): Promise<OrdenServicio> => {
    const { data } = await apiClient.delete<ApiResponse<OrdenServicio>>(`/operacion/${id}`);
    return data.data;
  },

  getCostosReales: async (idOrdenServicio: string): Promise<CostoReal[]> => {
    const { data } = await apiClient.get<ApiResponse<CostoReal[]>>(`/operacion/${idOrdenServicio}/costos-reales`);
    return data.data;
  },

  createCostoReal: async (payload: Partial<CostoReal>): Promise<CostoReal> => {
    const { data } = await apiClient.post<ApiResponse<CostoReal>>('/operacion/costos-reales', payload);
    return data.data;
  },
};
