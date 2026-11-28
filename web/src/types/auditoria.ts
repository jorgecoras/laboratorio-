export interface AuditoriaEvento {
  id_evento: string;
  id_registro?: string | null;
  id_admin?: string | null;
  tabla?: string | null;
  accion: string;
  datos_antes?: Record<string, unknown> | null;
  datos_despues?: Record<string, unknown> | null;
  ip?: string | null;
  creado_en: string;
  admin?: { id_admin: string; correo: string } | null;
}
