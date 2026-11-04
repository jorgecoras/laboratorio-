import { Response } from 'express';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: unknown;
}

export const sendSuccess = <T>(res: Response, data: T, message?: string, status = 200): Response => {
  return res.status(status).json({ success: true, data, message } as ApiResponse<T>);
};

export const sendError = (res: Response, message: string, status = 400, errors?: unknown): Response => {
  return res.status(status).json({ success: false, message, errors } as ApiResponse);
};
