import apiClient from './client';
import type {
  Cliente,
  CargoAdicionalCotizacion,
  Cotizacion,
  CotizacionCreateInput,
  CotizacionDetalle,
  CotizacionManualInput,
  Servicio,
  Solicitud,
  SolicitudCreateInput,
  TipoServicio,
} from '../types/comercial';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const comercialApi = {
  getClientes: async (): Promise<Cliente[]> => {
    const { data } = await apiClient.get<ApiResponse<Cliente[]>>('/comercial/clientes');
    return data.data;
  },

  createCliente: async (payload: Partial<Cliente>): Promise<Cliente> => {
    const { data } = await apiClient.post<ApiResponse<Cliente>>('/comercial/clientes', payload);
    return data.data;
  },

  updateCliente: async (id: string, payload: Partial<Cliente>): Promise<Cliente> => {
    const { data } = await apiClient.put<ApiResponse<Cliente>>(`/comercial/clientes/${id}`, payload);
    return data.data;
  },

  deleteCliente: async (id: string): Promise<Cliente> => {
    const { data } = await apiClient.delete<ApiResponse<Cliente>>(`/comercial/clientes/${id}`);
    return data.data;
  },

  getTiposServicio: async (): Promise<TipoServicio[]> => {
    const { data } = await apiClient.get<ApiResponse<TipoServicio[]>>('/comercial/tipos-servicio');
    return data.data;
  },

  createTipoServicio: async (payload: Partial<TipoServicio>): Promise<TipoServicio> => {
    const { data } = await apiClient.post<ApiResponse<TipoServicio>>('/comercial/tipos-servicio', payload);
    return data.data;
  },

  updateTipoServicio: async (id: string, payload: Partial<TipoServicio>): Promise<TipoServicio> => {
    const { data } = await apiClient.put<ApiResponse<TipoServicio>>(`/comercial/tipos-servicio/${id}`, payload);
    return data.data;
  },

  deleteTipoServicio: async (id: string): Promise<TipoServicio> => {
    const { data } = await apiClient.delete<ApiResponse<TipoServicio>>(`/comercial/tipos-servicio/${id}`);
    return data.data;
  },

  getServicios: async (): Promise<Servicio[]> => {
    const { data } = await apiClient.get<ApiResponse<Servicio[]>>('/comercial/servicios');
    return data.data;
  },

  createServicio: async (payload: Partial<Servicio>): Promise<Servicio> => {
    const { data } = await apiClient.post<ApiResponse<Servicio>>('/comercial/servicios', payload);
    return data.data;
  },

  updateServicio: async (id: string, payload: Partial<Servicio>): Promise<Servicio> => {
    const { data } = await apiClient.put<ApiResponse<Servicio>>(`/comercial/servicios/${id}`, payload);
    return data.data;
  },

  deleteServicio: async (id: string): Promise<Servicio> => {
    const { data } = await apiClient.delete<ApiResponse<Servicio>>(`/comercial/servicios/${id}`);
    return data.data;
  },

  getSolicitudes: async (): Promise<Solicitud[]> => {
    const { data } = await apiClient.get<ApiResponse<Solicitud[]>>('/comercial/solicitudes');
    return data.data;
  },

  createSolicitud: async (payload: SolicitudCreateInput): Promise<Solicitud> => {
    const { data } = await apiClient.post<ApiResponse<Solicitud>>('/comercial/solicitudes', payload);
    return data.data;
  },

  getCotizaciones: async (): Promise<Cotizacion[]> => {
    const { data } = await apiClient.get<ApiResponse<Cotizacion[]>>('/comercial/cotizaciones');
    return data.data;
  },

  createCotizacion: async (payload: CotizacionCreateInput): Promise<Cotizacion> => {
    const { data } = await apiClient.post<ApiResponse<Cotizacion>>('/comercial/cotizaciones', payload);
    return data.data;
  },

  createCotizacionManual: async (payload: CotizacionManualInput): Promise<Cotizacion> => {
    const { data } = await apiClient.post<ApiResponse<Cotizacion>>('/comercial/cotizaciones/manual', payload);
    return data.data;
  },

  createCotizacionVersion: async (id: string): Promise<Cotizacion> => {
    const { data } = await apiClient.post<ApiResponse<Cotizacion>>(`/comercial/cotizaciones/${id}/versiones`);
    return data.data;
  },

  addCotizacionDetalle: async (
    idVersion: string,
    payload: { id_servicio: string; cantidad: number; precio_unit: number }
  ): Promise<CotizacionDetalle> => {
    const { data } = await apiClient.post<ApiResponse<CotizacionDetalle>>(
      `/comercial/versiones/${idVersion}/detalles`,
      payload
    );
    return data.data;
  },

  updateCotizacionDetallePrecio: async (idDetalle: string, precioUnitario: number): Promise<CotizacionDetalle> => {
    const { data } = await apiClient.put<ApiResponse<CotizacionDetalle>>(
      `/comercial/detalles/${idDetalle}`,
      { precio_unit: precioUnitario }
    );
    return data.data;
  },

  addCotizacionCargoAdicional: async (
    idVersion: string,
    payload: { nombre: string; descripcion?: string; cantidad: number; precio_unit: number }
  ): Promise<CargoAdicionalCotizacion> => {
    const { data } = await apiClient.post<ApiResponse<CargoAdicionalCotizacion>>(
      `/comercial/versiones/${idVersion}/cargos-adicionales`,
      payload
    );
    return data.data;
  },

  sendCotizacion: async (id: string): Promise<Cotizacion> => {
    const { data } = await apiClient.post<ApiResponse<Cotizacion>>(`/comercial/cotizaciones/${id}/enviar`);
    return data.data;
  },

  deleteCotizacion: async (id: string): Promise<Cotizacion> => {
    const { data } = await apiClient.delete<ApiResponse<Cotizacion>>(`/comercial/cotizaciones/${id}`);
    return data.data;
  },
};
