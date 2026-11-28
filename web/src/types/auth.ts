export type AuthUser =
  | {
      tipo: 'admin';
      id_admin: string;
      correo: string;
      activo: boolean;
      creado_en: string;
    }
  | {
      tipo: 'cliente';
      id_usuario_cliente: string;
      id_cliente: string;
      correo: string;
      activo: boolean;
      creado_en: string;
      cliente: { razon_social: string; activo: boolean };
    };

export type AdminUser = Extract<AuthUser, { tipo: 'admin' }>;

export type LoginUser =
  | { tipo: 'admin'; id_admin: string; correo: string }
  | { tipo: 'cliente'; id_usuario_cliente: string; id_cliente: string; correo: string; razon_social: string };

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: LoginUser;
}

export interface LoginForm {
  correo: string;
  contrasena: string;
}
