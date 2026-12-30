import type { ApiResponse, ErrorCode } from '@acp/contracts/http';

/**
 * 统一前端 HTTP 请求封装（供平台、教师端、学生端共同复用）
 * - 自动带 Cookie（credentials: 'same-origin'）
 * - 自动解析 { ok, data, error }
 * - 遇到 401 时可自动跳转 /login
 */

export class ApiClientError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: ErrorCode, message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  redirectOnUnauthorized?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, headers, redirectOnUnauthorized = true, ...rest } = options;

  const response = await fetch(path, {
    credentials: 'same-origin',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  if (response.status === 401 && redirectOnUnauthorized && typeof window !== 'undefined') {
    const current = window.location.pathname;
    if (!current.startsWith('/login') && !current.startsWith('/signup')) {
      window.location.href = `/login?next=${encodeURIComponent(current)}`;
    }
  }

  let json: ApiResponse<T> | null = null;
  try {
    json = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiClientError(
      'INTERNAL_ERROR',
      '服务返回了无法解析的响应',
      response.status,
    );
  }

  if (!response.ok || !json.ok) {
    const err = json && !json.ok ? json.error : undefined;
    throw new ApiClientError(
      err?.code ?? 'INTERNAL_ERROR',
      err?.message ?? '请求失败，请稍后再试',
      response.status,
      err?.details,
    );
  }

  return json.data;
}

export const apiClient = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),
};
