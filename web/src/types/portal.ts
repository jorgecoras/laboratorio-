export interface EnvioCotizacion {
  id_envio: string;
  id_version: string;
  id_cliente: string;
  id_admin: string;
  estado: string;
  enviado_en: string;
  cliente?: { id_cliente: string; razon_social: string };
  admin?: { id_admin: string; correo: string };
}

export interface RespuestaClienteCotizacion {
  id_respuesta: string;
  id_envio: string;
  id_usuario_cliente: string;
  decision: 'aprobada' | 'rechazada';
  comentario?: string | null;
  respondido_en: string;
}

export interface MensajePortal {
  id_mensaje: string;
  id_solicitud?: string | null;
  id_admin?: string | null;
  id_usuario_cliente?: string | null;
  contenido: string;
  creado_en: string;
  admin?: { id_admin: string; correo: string } | null;
  usuario_cliente?: { id_usuario_cliente: string; correo: string } | null;
}

export interface EntregaInforme {
  id_entrega: string;
  id_informe: string;
  id_cliente: string;
  id_admin: string;
  entregado_en: string;
  informe?: { id_informe: string; codigo: string };
  cliente?: { id_cliente: string; razon_social: string };
}

export type ClientRequestStatus = 'pendiente' | 'en_proceso' | 'cotizada' | 'cancelada' | 'error_borrador';

export interface ClientRequest {
  id_solicitud: string;
  id_cliente: string;
  estado: ClientRequestStatus;
  descripcion?: string | null;
  creado_en: string;
  actualizado_en: string;
  puede_reintentar_borrador?: boolean;
  cliente?: { id_cliente: string; razon_social: string; correo: string };
  cotizaciones?: Array<{ id_cotizacion: string; codigo: string; estado: string }>;
}

export interface RequestQuoteInput {
  detalles: Array<{ id_servicio: string; cantidad: number; precio_unit: number }>;
  notas?: string;
  plazo_dias: number;
  condiciones?: string;
}
