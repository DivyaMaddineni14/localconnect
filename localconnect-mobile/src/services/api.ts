import axios from 'axios';
import { Platform } from 'react-native';
import { getToken } from './storage';

/**
 * Base URL of the LocalConnect API.
 * - `EXPO_PUBLIC_API_URL` wins when set in `.env`
 * - Android emulators reach the host machine through 10.0.2.2
 * - iOS simulators / web can use localhost
 */
const fallbackBaseUrl = Platform.select({
  android: 'http://10.0.2.2:9004/api',
  default: 'http://localhost:9004/api',
});

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.trim() || fallbackBaseUrl;

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Turns any thrown value into a message that is safe to show in the UI. */
export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: unknown; debug?: unknown } | undefined;
    if (typeof data?.message === 'string' && data.message.length > 0) {
      if (
        process.env.NODE_ENV !== 'production' &&
        typeof data.debug === 'string' &&
        data.debug.length > 0
      ) {
        return `${data.message} (${data.debug})`;
      }
      return data.message;
    }
    if (!error.response) {
      return `Cannot reach the server at ${API_BASE_URL}. Check your connection and API URL.`;
    }
    if (error.response.status >= 500) {
      return 'The server had a problem. Please try again in a moment.';
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

/** True when the API rejected the stored token (expired, revoked or invalid). */
export function isUnauthorizedError(error: unknown): boolean {
  return (
    axios.isAxiosError(error) &&
    (error.response?.status === 401 || error.response?.status === 403)
  );
}
