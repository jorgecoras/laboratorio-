import apiClient from './client';
import type { Dataset, ModeloML, PrediccionML, RecomendacionReposicion } from '../types/ml';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const mlApi = {
  getResumen: async (): Promise<{ datasets: number; modelos: number; predicciones: number; recomendaciones: number; total: number }> => {
    const { data } = await apiClient.get<ApiResponse<{ datasets: number; modelos: number; predicciones: number; recomendaciones: number; total: number }>>('/ml/resumen');
    return data.data;
  },

  getPrediccionesPorVersion: async (id_version: string): Promise<PrediccionML[]> => {
    const { data } = await apiClient.get<ApiResponse<PrediccionML[]>>(`/ml/predicciones/version/${id_version}`);
    return data.data;
  },

  getDatasets: async (): Promise<Dataset[]> => {
    const { data } = await apiClient.get<ApiResponse<Dataset[]>>('/ml/datasets');
    return data.data;
  },
  createDataset: async (payload: Partial<Dataset>): Promise<Dataset> => {
    const { data } = await apiClient.post<ApiResponse<Dataset>>('/ml/datasets', payload);
    return data.data;
  },

  getModelos: async (): Promise<ModeloML[]> => {
    const { data } = await apiClient.get<ApiResponse<ModeloML[]>>('/ml/modelos');
    return data.data;
  },
  createModelo: async (payload: Partial<ModeloML>): Promise<ModeloML> => {
    const { data } = await apiClient.post<ApiResponse<ModeloML>>('/ml/modelos', payload);
    return data.data;
  },

  getPredicciones: async (): Promise<PrediccionML[]> => {
    const { data } = await apiClient.get<ApiResponse<PrediccionML[]>>('/ml/predicciones');
    return data.data;
  },
  createPrediccion: async (payload: Partial<PrediccionML>): Promise<PrediccionML> => {
    const { data } = await apiClient.post<ApiResponse<PrediccionML>>('/ml/predicciones', payload);
    return data.data;
  },

  getRecomendaciones: async (): Promise<RecomendacionReposicion[]> => {
    const { data } = await apiClient.get<ApiResponse<RecomendacionReposicion[]>>('/ml/recomendaciones');
    return data.data;
  },
  createRecomendacion: async (payload: Partial<RecomendacionReposicion>): Promise<RecomendacionReposicion> => {
    const { data } = await apiClient.post<ApiResponse<RecomendacionReposicion>>('/ml/recomendaciones', payload);
    return data.data;
  },
};
