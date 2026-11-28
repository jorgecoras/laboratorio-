import apiClient from './client';
import type { ClientRequest, ClientRequestStatus, EntregaInforme, MensajePortal, RequestQuoteInput, RespuestaClienteCotizacion, EnvioCotizacion } from '../types/portal';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const portalApi = {
  getSolicitudes: async (): Promise<ClientRequest[]> => {
    const { data } = await apiClient.get<ApiResponse<ClientRequest[]>>('/portal/solicitudes');
    return data.data;
  },
  updateSolicitudStatus: async (id: string, estado: ClientRequestStatus): Promise<ClientRequest> => {
    const { data } = await apiClient.patch<ApiResponse<ClientRequest>>(`/portal/solicitudes/${id}/estado`, { estado });
    return data.data;
  },
  reintentarBorrador: async (id: string): Promise<{ id_solicitud: string; estado: ClientRequestStatus }> => {
    const { data } = await apiClient.post<ApiResponse<{ id_solicitud: string; estado: ClientRequestStatus }>>(
      `/portal/solicitudes/${id}/reintentar-borrador`
    );
    return data.data;
  },
  createAndSendRequestQuote: async (id: string, payload: RequestQuoteInput): Promise<void> => {
    await apiClient.post<ApiResponse<unknown>>(`/portal/solicitudes/${id}/cotizar`, payload);
  },

  getResumen: async (): Promise<{ cotizaciones: number; respuestas: number; mensajes: number; entregas: number; total: number }> => {
    const { data } = await apiClient.get<ApiResponse<{ cotizaciones: number; respuestas: number; mensajes: number; entregas: number; total: number }>>('/portal/resumen');
    return data.data;
  },

  getEnviosCotizacion: async (): Promise<EnvioCotizacion[]> => {
    const { data } = await apiClient.get<ApiResponse<EnvioCotizacion[]>>('/portal/cotizaciones');
    return data.data;
  },
  createEnvioCotizacion: async (payload: Partial<EnvioCotizacion>): Promise<EnvioCotizacion> => {
    const { data } = await apiClient.post<ApiResponse<EnvioCotizacion>>('/portal/cotizaciones', payload);
    return data.data;
  },

  getRespuestasCotizacion: async (): Promise<RespuestaClienteCotizacion[]> => {
    const { data } = await apiClient.get<ApiResponse<RespuestaClienteCotizacion[]>>('/portal/respuestas');
    return data.data;
  },
  createRespuestaCotizacion: async (payload: Partial<RespuestaClienteCotizacion>): Promise<RespuestaClienteCotizacion> => {
    const { data } = await apiClient.post<ApiResponse<RespuestaClienteCotizacion>>('/portal/respuestas', payload);
    return data.data;
  },

  getMensajes: async (): Promise<MensajePortal[]> => {
    const { data } = await apiClient.get<ApiResponse<MensajePortal[]>>('/portal/mensajes');
    return data.data;
  },
  createMensaje: async (payload: Partial<MensajePortal>): Promise<MensajePortal> => {
    const { data } = await apiClient.post<ApiResponse<MensajePortal>>('/portal/mensajes', payload);
    return data.data;
  },

  getEntregas: async (): Promise<EntregaInforme[]> => {
    const { data } = await apiClient.get<ApiResponse<EntregaInforme[]>>('/portal/entregas');
    return data.data;
  },
  createEntrega: async (payload: Partial<EntregaInforme>): Promise<EntregaInforme> => {
    const { data } = await apiClient.post<ApiResponse<EntregaInforme>>('/portal/entregas', payload);
    return data.data;
  },
};
