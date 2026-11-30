import axios from 'axios';
import type { AxiosError, AxiosRequestConfig } from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Adjunta el access token a cada request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Refresca el token si expira (401)
const clearSession = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  // Sin esto, zustand rehidrata isAuthenticated=true y la app vuelve a redirigir en bucle
  localStorage.removeItem('auth-storage');
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !original?._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');

      if (refreshToken) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
          const newToken: string = data.data.accessToken;
          localStorage.setItem('accessToken', newToken);
          if (original.headers) {
            original.headers['Authorization'] = `Bearer ${newToken}`;
          }
          return apiClient(original);
        } catch {
          clearSession();
        }
      } else {
        clearSession();
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
