import apiClient from './client';
import type {
  OrdenCompra,
  OrdenCompraInput,
  Proveedor,
  Recepcion,
  RecepcionInput,
  Requerimiento,
  RequerimientoInput,
} from '../types/compras';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const comprasApi = {
  getProveedores: async (): Promise<Proveedor[]> => {
    const { data } = await apiClient.get<ApiResponse<Proveedor[]>>('/compras/proveedores');
    return data.data;
  },

  createProveedor: async (payload: Partial<Proveedor>): Promise<Proveedor> => {
    const { data } = await apiClient.post<ApiResponse<Proveedor>>('/compras/proveedores', payload);
    return data.data;
  },

  updateProveedor: async (id: string, payload: Partial<Proveedor>): Promise<Proveedor> => {
    const { data } = await apiClient.put<ApiResponse<Proveedor>>(`/compras/proveedores/${id}`, payload);
    return data.data;
  },

  deleteProveedor: async (id: string): Promise<Proveedor> => {
    const { data } = await apiClient.delete<ApiResponse<Proveedor>>(`/compras/proveedores/${id}`);
    return data.data;
  },

  getRequerimientos: async (): Promise<Requerimiento[]> => {
    const { data } = await apiClient.get<ApiResponse<Requerimiento[]>>('/compras/requerimientos');
    return data.data;
  },

  createRequerimiento: async (payload: RequerimientoInput): Promise<Requerimiento> => {
    const { data } = await apiClient.post<ApiResponse<Requerimiento>>('/compras/requerimientos', payload);
    return data.data;
  },

  updateRequerimiento: async (id: string, payload: RequerimientoInput): Promise<Requerimiento> => {
    const { data } = await apiClient.put<ApiResponse<Requerimiento>>(`/compras/requerimientos/${id}`, payload);
    return data.data;
  },

  deleteRequerimiento: async (id: string): Promise<Requerimiento> => {
    const { data } = await apiClient.delete<ApiResponse<Requerimiento>>(`/compras/requerimientos/${id}`);
    return data.data;
  },

  getOrdenesCompra: async (): Promise<OrdenCompra[]> => {
    const { data } = await apiClient.get<ApiResponse<OrdenCompra[]>>('/compras/ordenes-compra');
    return data.data;
  },

  createOrdenCompra: async (payload: OrdenCompraInput): Promise<OrdenCompra> => {
    const { data } = await apiClient.post<ApiResponse<OrdenCompra>>('/compras/ordenes-compra', payload);
    return data.data;
  },

  updateOrdenCompra: async (id: string, payload: OrdenCompraInput): Promise<OrdenCompra> => {
    const { data } = await apiClient.put<ApiResponse<OrdenCompra>>(`/compras/ordenes-compra/${id}`, payload);
    return data.data;
  },

  deleteOrdenCompra: async (id: string): Promise<OrdenCompra> => {
    const { data } = await apiClient.delete<ApiResponse<OrdenCompra>>(`/compras/ordenes-compra/${id}`);
    return data.data;
  },

  getRecepciones: async (): Promise<Recepcion[]> => {
    const { data } = await apiClient.get<ApiResponse<Recepcion[]>>('/compras/recepciones');
    return data.data;
  },

  createRecepcion: async (payload: RecepcionInput): Promise<Recepcion> => {
    const { data } = await apiClient.post<ApiResponse<Recepcion>>('/compras/recepciones', payload);
    return data.data;
  },
};
