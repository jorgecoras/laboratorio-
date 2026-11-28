import apiClient from './client';
import type { AuthResponse, AuthUser, LoginForm } from '../types/auth';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface RegisterClienteForm {
  razon_social: string;
  correo: string;
  contrasena: string;
  ruc?: string;
  telefono?: string;
}

export const authApi = {
  login: async (credentials: LoginForm): Promise<AuthResponse> => {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', {
      correo: credentials.correo,
      contrasena: credentials.contrasena,
    });
    return data.data;
  },

  loginCliente: async (credentials: LoginForm): Promise<AuthResponse> => {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>('/portal/auth/login', {
      correo: credentials.correo,
      contrasena: credentials.contrasena,
    });
    return data.data;
  },

  registerCliente: async (form: RegisterClienteForm): Promise<{ message: string }> => {
    const { data } = await apiClient.post<ApiResponse<{ message: string }>>('/portal/auth/register', form);
    return data.data;
  },

  me: async (): Promise<AuthUser> => {
    const { data } = await apiClient.get<ApiResponse<AuthUser>>('/auth/me');
    return data.data;
  },

  refresh: async (refreshToken: string): Promise<{ accessToken: string }> => {
    const { data } = await apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh', {
      refreshToken,
    });
    return data.data;
  },
};
