import apiClient from './client';

interface ApiResponse<T> { success: boolean; data: T; }

export const iaApi = {
  sugerir: async (texto: string): Promise<string[]> => {
    const { data } = await apiClient.post<ApiResponse<{ sugerencias: string[] }>>('/ia/sugerir', { texto });
    return data.data.sugerencias;
  },

  mejorar: async (texto: string): Promise<string> => {
    const { data } = await apiClient.post<ApiResponse<{ texto: string }>>('/ia/mejorar', { texto });
    return data.data.texto;
  },

  chat: async (mensaje: string, historial: { role: 'user' | 'assistant'; content: string }[] = []): Promise<string> => {
    const { data } = await apiClient.post<ApiResponse<{ respuesta: string }>>('/ia/chat', { mensaje, historial });
    return data.data.respuesta;
  },
};
