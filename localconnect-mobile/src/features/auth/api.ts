import { api } from '@/services/api';
import type { AuthSession, AuthUser, LoginInput, RegisterInput } from './types';

export async function loginRequest(input: LoginInput): Promise<AuthSession> {
  const { data } = await api.post<AuthSession>('/auth/login', input);
  return data;
}

export async function registerRequest(input: RegisterInput): Promise<AuthSession> {
  const { data } = await api.post<AuthSession>('/auth/register', input);
  return data;
}

export async function requestPasswordReset(email: string): Promise<void> {
  await api.post('/auth/forgot-password', { email });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await api.post('/auth/reset-password', { token, password });
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const { data } = await api.get<{ user: AuthUser }>('/auth/me');
  return data.user;
}
