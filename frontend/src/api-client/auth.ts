import { request, storeAuthToken } from './base';

export type AuthCredentials = {
  email: string;
  password: string;
};

export type RegisterResponse = {
  id: string;
  email: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: 'bearer';
};

export async function registerUser(payload: AuthCredentials): Promise<RegisterResponse> {
  return request<RegisterResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: AuthCredentials): Promise<LoginResponse> {
  const token = await request<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  storeAuthToken(token);
  return token;
}

export async function registerAndLogin(payload: AuthCredentials): Promise<RegisterResponse> {
  const user = await registerUser(payload);
  await loginUser(payload);
  return user;
}
