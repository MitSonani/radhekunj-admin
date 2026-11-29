import { config } from '@/config';
import { clearSession, getAccessToken } from '@/lib/auth';
import { ApiError, type ErrorResponse } from '@/types/api';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  params?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  responseType?: 'json' | 'blob';
}

function buildUrl(path: string, params?: RequestOptions['params']): string {
  if (config.isProduction && !process.env.NEXT_PUBLIC_API_URL) {
    throw new ApiError(500, 'NEXT_PUBLIC_API_URL is required in production.');
  }

  let url = `${config.apiUrl}${path}`;

  if (!params) {
    return url;
  }

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  if (queryString) {
    url += `?${queryString}`;
  }

  return url;
}

async function parseError(response: Response): Promise<ApiError> {
  let payload: (ErrorResponse & { data?: unknown }) | null = null;

  try {
    payload = (await response.json()) as ErrorResponse & { data?: unknown };
  } catch {
    payload = null;
  }

  return new ApiError(response.status, payload?.message || `Request failed with status ${response.status}`, {
    requestId: payload?.requestId,
    details: payload?.details || payload?.data,
  });
}

/**
 * Central HTTP client.
 * Business endpoints belong in service modules, not in UI components.
 * Authentication uses the Backend Bearer JWT contract when a session token exists.
 */
async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, body, responseType, ...rest } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const defaultHeaders: HeadersInit = {};
  if (body !== undefined && !isFormData) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  const token = getAccessToken();
  if (token) {
    defaultHeaders.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(buildUrl(path, params), {
      ...rest,
      headers: {
        ...defaultHeaders,
        ...headers,
      },
      body: isFormData ? (body as FormData) : body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      if (response.status === 401 && token) {
        clearSession();
      }
      throw await parseError(response);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    if (responseType === 'blob') {
      return (await response.blob()) as unknown as T;
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(0, error instanceof Error ? error.message : 'An unexpected network error occurred');
  }
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'GET' }),

  getBlob: (path: string, options?: RequestOptions) =>
    request<Blob>(path, { ...options, method: 'GET', responseType: 'blob' }),

  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),

  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),

  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),

  delete: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'DELETE' }),
};

export type { RequestOptions };
