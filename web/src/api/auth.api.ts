import apiClient from './client';
import type { AuthResponse, AdminUser, LoginForm } from '../types/auth';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const authApi = {
  login: async (credentials: LoginForm): Promise<AuthResponse> => {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>('/auth/login', {
      correo: credentials.correo,
      contrasena: credentials.contrasena,
    });
    return data.data;
  },

  me: async (): Promise<AdminUser> => {
    const { data } = await apiClient.get<ApiResponse<AdminUser>>('/auth/me');
    return data.data;
  },

  refresh: async (refreshToken: string): Promise<{ accessToken: string }> => {
    const { data } = await apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh', {
      refreshToken,
    });
    return data.data;
  },
};
