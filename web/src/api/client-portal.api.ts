import apiClient from './client';
import type { Informe } from '../types/laboratorio';

export interface ClientPortalQuote {
  id_envio: string;
  id_version: string;
  estado: string;
  enviado_en: string;
  version: {
    notas: string | null;
    cotizacion: { codigo: string };
    detalles: Array<{
      servicio: {
        codigo: string;
        nombre: string;
        descripcion: string | null;
        tipo_servicio: { nombre: string };
      };
      cantidad: number;
      precio_unit: number | string | null;
    }>;
    cargos_adicionales: Array<{
      id_cargo_adicional: string;
      nombre: string;
      descripcion: string | null;
      cantidad: number;
      precio_unit: number | string;
    }>;
    condiciones: Array<{ descripcion: string }>;
    entregables: Array<{ descripcion: string; plazo_dias: number }>;
  };
  respuestas: Array<{ decision: 'aprobada' | 'rechazada'; comentario: string | null; respondido_en: string }>;
}

export interface ClientPortalRequest {
  id_solicitud: string;
  estado: string;
  descripcion: string | null;
  creado_en: string;
}

export interface ClientPortalMessage {
  id_mensaje: string;
  id_solicitud: string | null;
  id_admin: string | null;
  id_usuario_cliente: string | null;
  contenido: string;
  creado_en: string;
  admin: { correo: string } | null;
  usuario_cliente: { correo: string } | null;
}

export interface ClientPortalDelivery {
  id_entrega: string;
  entregado_en: string;
  informe: Informe;
}

export interface ClientCatalogService {
  id_servicio: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
}

export interface ClientCatalogCategory {
  id_tipo_servicio: string;
  nombre: string;
  descripcion: string | null;
  servicios: ClientCatalogService[];
}

export interface ClientPortalData {
  cliente: { id_cliente: string; razon_social: string; correo: string };
  solicitudes: ClientPortalRequest[];
  cotizaciones: ClientPortalQuote[];
  mensajes: ClientPortalMessage[];
  entregas: ClientPortalDelivery[];
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const clientPortalApi = {
  getPortal: async (): Promise<ClientPortalData> => {
    const { data } = await apiClient.get<ApiResponse<ClientPortalData>>('/portal/cliente');
    return data.data;
  },
  getServiceCatalog: async (): Promise<ClientCatalogCategory[]> => {
    const { data } = await apiClient.get<ApiResponse<ClientCatalogCategory[]>>('/portal/cliente/catalogo-servicios');
    return data.data;
  },
  createRequest: async (payload: {
    descripcion: string;
    servicios: Array<{ id_servicio: string; cantidad: number }>;
  }): Promise<ClientPortalRequest> => {
    const { data } = await apiClient.post<ApiResponse<ClientPortalRequest>>('/portal/cliente/solicitudes', payload);
    return data.data;
  },
  respondToQuote: async (payload: { id_envio: string; decision: 'aprobada' | 'rechazada'; comentario: string }): Promise<void> => {
    await apiClient.post<ApiResponse<unknown>>('/portal/cliente/respuestas', payload);
  },
  sendMessage: async (payload: { id_solicitud: string; contenido: string }): Promise<void> => {
    await apiClient.post<ApiResponse<unknown>>('/portal/cliente/mensajes', payload);
  },
};
