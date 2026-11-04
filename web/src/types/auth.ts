export interface AdminUser {
  id_admin: string;
  correo: string;
  activo: boolean;
  creado_en: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  admin: Pick<AdminUser, 'id_admin' | 'correo'>;
}

export interface LoginForm {
  correo: string;
  contrasena: string;
}
