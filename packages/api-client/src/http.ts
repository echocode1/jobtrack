import axios, { type AxiosInstance } from 'axios';
import type { ApiError } from '@jobtrack/types';
let instance: AxiosInstance | null = null;
export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}
export interface HttpOptions {
  baseURL?: string;
  getToken?: () => string | null;
  onUnauthorized?: () => void;
}
export function createHttp({ baseURL, getToken, onUnauthorized }: HttpOptions = {}): AxiosInstance {
  const http = axios.create({
    baseURL: baseURL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api',
    timeout: 15_000,
    headers: { 'Content-Type': 'application/json' },
  });
  http.interceptors.request.use((config) => {
    const token = getToken?.();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  http.interceptors.response.use(
    (r) => r,
    (error: unknown) => {
      if (axios.isAxiosError<ApiError>(error)) {
        if (error.response?.status === 401 && getToken?.()) onUnauthorized?.();
        throw new ApiRequestError(
          error.response?.data?.message ??
            'Could not reach the server. Check your connection and try again.',
          error.response?.status ?? 0,
          error.response?.data?.details,
        );
      }
      throw error;
    },
  );
  return http;
}
export function configureHttp(options: HttpOptions): AxiosInstance {
  instance = createHttp(options);
  return instance;
}
export function getHttp(): AxiosInstance {
  instance ??= createHttp();
  return instance;
}
