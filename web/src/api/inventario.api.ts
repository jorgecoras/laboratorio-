import apiClient from './client';
import type { Almacen, Item, Lote, Movimiento } from '../types/inventario';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const inventarioApi = {
  getAlmacenes: async (): Promise<Almacen[]> => {
    const { data } = await apiClient.get<ApiResponse<Almacen[]>>('/inventario/almacenes');
    return data.data;
  },

  createAlmacen: async (payload: Partial<Almacen>): Promise<Almacen> => {
    const { data } = await apiClient.post<ApiResponse<Almacen>>('/inventario/almacenes', payload);
    return data.data;
  },

  updateAlmacen: async (id: string, payload: Partial<Almacen>): Promise<Almacen> => {
    const { data } = await apiClient.put<ApiResponse<Almacen>>(`/inventario/almacenes/${id}`, payload);
    return data.data;
  },

  deleteAlmacen: async (id: string): Promise<Almacen> => {
    const { data } = await apiClient.delete<ApiResponse<Almacen>>(`/inventario/almacenes/${id}`);
    return data.data;
  },

  getItems: async (): Promise<Item[]> => {
    const { data } = await apiClient.get<ApiResponse<Item[]>>('/inventario/items');
    return data.data;
  },

  createItem: async (payload: Partial<Item>): Promise<Item> => {
    const { data } = await apiClient.post<ApiResponse<Item>>('/inventario/items', payload);
    return data.data;
  },

  updateItem: async (id: string, payload: Partial<Item>): Promise<Item> => {
    const { data } = await apiClient.put<ApiResponse<Item>>(`/inventario/items/${id}`, payload);
    return data.data;
  },

  deleteItem: async (id: string): Promise<Item> => {
    const { data } = await apiClient.delete<ApiResponse<Item>>(`/inventario/items/${id}`);
    return data.data;
  },

  getLotes: async (): Promise<Lote[]> => {
    const { data } = await apiClient.get<ApiResponse<Lote[]>>('/inventario/lotes');
    return data.data;
  },

  createLote: async (payload: Partial<Lote>): Promise<Lote> => {
    const { data } = await apiClient.post<ApiResponse<Lote>>('/inventario/lotes', payload);
    return data.data;
  },

  getMovimientos: async (): Promise<Movimiento[]> => {
    const { data } = await apiClient.get<ApiResponse<Movimiento[]>>('/inventario/movimientos');
    return data.data;
  },

  createMovimiento: async (payload: Partial<Movimiento>): Promise<Movimiento> => {
    const { data } = await apiClient.post<ApiResponse<Movimiento>>('/inventario/movimientos', payload);
    return data.data;
  },
};
