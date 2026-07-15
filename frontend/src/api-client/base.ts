export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

const TOKEN_KEY = 'brightcone.access_token';
const TOKEN_TYPE_KEY = 'brightcone.token_type';

export type AuthToken = {
  access_token: string;
  token_type: 'bearer';
};

export function getStoredAuthToken(): AuthToken | null {
  const access_token = window.localStorage.getItem(TOKEN_KEY);
  const token_type = window.localStorage.getItem(TOKEN_TYPE_KEY) as 'bearer' | null;

  if (!access_token || !token_type) {
    return null;
  }

  return { access_token, token_type };
}

export function storeAuthToken(token: AuthToken): void {
  window.localStorage.setItem(TOKEN_KEY, token.access_token);
  window.localStorage.setItem(TOKEN_TYPE_KEY, token.token_type);
}

export function clearAuthToken(): void {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(TOKEN_TYPE_KEY);
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  let message = 'Something went wrong.';

  try {
    const data = (await response.json()) as { detail?: string | { message?: string } };
    if (typeof data.detail === 'string') {
      message = data.detail;
    } else if (data.detail && typeof data.detail === 'object' && 'message' in data.detail) {
      message = data.detail.message ?? message;
    }
  } catch {
    // ignore parse errors
  }

  if (response.status === 401) {
    clearAuthToken();
  }

  throw new ApiError(message, response.status);
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getStoredAuthToken();
  const headers = new Headers(init?.headers);

  if (!headers.has('Content-Type') && init?.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (token?.access_token) {
    headers.set('Authorization', `Bearer ${token.access_token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  return parseResponse<T>(response);
}
