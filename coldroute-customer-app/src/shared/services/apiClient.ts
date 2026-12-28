/**
 * Zoopp Customer App — API Client
 * Base URL: https://zoopp-backend.onrender.com/api/v1
 * - Auto-attaches Bearer token from AsyncStorage
 * - Handles 401 → token refresh → retry once
 * - All errors are thrown as { message, status } objects
 */

import { storage } from './storage';

export const API_BASE = 'https://zoopp-backend.onrender.com/api/v1';

type RequestOptions = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  skipAuth?: boolean;
};

type ApiError = {
  code?: string;
  message: string;
  status: number;
};

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

function onRefreshed(token: string) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

function addRefreshSubscriber(cb: (token: string) => void) {
  refreshSubscribers.push(cb);
}

async function refreshTokens(): Promise<string> {
  const [refreshToken, deviceId] = await Promise.all([
    storage.getRefreshToken(),
    storage.getOrCreateDeviceId(),
  ]);
  if (!refreshToken) throw new Error('No refresh token');

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken, deviceId }),
  });

  if (!res.ok) {
    await storage.clearAll();
    throw new Error('Session expired. Please log in again.');
  }

  const raw = await res.json();
  const payload = raw?.data ?? raw;
  console.log('🔄 [AUTH REFRESH 200]:', payload);
  if (!payload?.accessToken) {
    await storage.clearAll();
    throw new Error('Invalid refresh response.');
  }
  await storage.setTokens(payload.accessToken, payload.refreshToken || refreshToken);
  return payload.accessToken;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, headers = {}, skipAuth = false } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const buildHeaders = async (): Promise<Record<string, string>> => {
    const h: Record<string, string> = {
      Accept: 'application/json',
      ...headers,
    };
    if (isFormData) {
      delete h['Content-Type'];
      delete h['content-type'];
    } else if (!h['Content-Type'] && !h['content-type']) {
      h['Content-Type'] = 'application/json';
    }
    if (!skipAuth) {
      const token = await storage.getAccessToken();
      if (token) h['Authorization'] = `Bearer ${token}`;
    }
    return h;
  };

  const makeRequest = async (token?: string): Promise<Response> => {
    const h = await buildHeaders();
    if (token) h['Authorization'] = `Bearer ${token}`;
    return fetch(`${API_BASE}${path}`, {
      method,
      headers: h,
      body: body == null ? undefined : isFormData ? (body as any) : JSON.stringify(body),
    });
  };

  let res = await makeRequest();

  // 401 → refresh token and retry once
  if (res.status === 401 && !skipAuth) {
    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const newToken = await refreshTokens();
        isRefreshing = false;
        onRefreshed(newToken);
        res = await makeRequest(newToken);
      } catch {
        isRefreshing = false;
        refreshSubscribers = [];
        throw { message: 'Session expired. Please log in again.', status: 401 } as ApiError;
      }
    } else {
      const newToken = await new Promise<string>((resolve) => addRefreshSubscriber(resolve));
      res = await makeRequest(newToken);
    }
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code: string | undefined;
    try {
      const errBody = await res.json();
      console.warn(`⚠️ [API ${method} ${path} ERROR ${res.status}]:`, errBody);
      code = errBody?.code || errBody?.errorCode;
      if (Array.isArray(errBody?.message)) {
        message = errBody.message.join('. ');
      } else {
        message = errBody?.message || errBody?.error || message;
      }
    } catch {}
    throw { code, message, status: res.status } as ApiError;
  }

  if (res.status === 204) {
    console.log(`📡 [API ${method} ${path} 204]: (No Content)`);
    return undefined as T;
  }

  const data = await res.json();
  console.log(`📡 [API ${method} ${path} ${res.status}]:`, data);
  return data as T;
}

export const api = {
  get: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...opts, method: 'GET' }),
  post: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method'>) =>
    apiRequest<T>(path, { ...opts, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method'>) =>
    apiRequest<T>(path, { ...opts, method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown, opts?: Omit<RequestOptions, 'method'>) =>
    apiRequest<T>(path, { ...opts, method: 'PUT', body }),
  delete: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>) =>
    apiRequest<T>(path, { ...opts, method: 'DELETE' }),
};
