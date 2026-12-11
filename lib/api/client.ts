import { useAuthStore } from '@/features/auth/store/auth.store';
import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from 'axios';

/**
 * Format d'erreur standard renvoyé par Laravel
 * (422 validation, 404, 500, etc.)
 */
interface LaravelErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
}

/**
 * Erreur normalisée utilisée dans toute l'application
 * (repositories, stores, composants)
 */
export interface ApiError {
  message: string;
  status?: number;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Implémentation concrète de `ApiError`.
 *
 * Hérite de `Error` (et non d'un simple objet) pour que les rejets de
 * promesses restent de vraies erreurs : l'overlay Next.js (et la console)
 * affiche alors le message et la pile, au lieu de « [object Object] ».
 */
export class ApiClientError extends Error implements ApiError {
  status?: number;
  fieldErrors?: Record<string, string[]>;

  constructor(
    message: string,
    status?: number,
    fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Transforme une erreur Axios/Laravel en objet ApiError exploitable
 * par l'UI (messages globaux + erreurs de champ pour les formulaires Zod)
 */
function normalizeApiError(
  error: AxiosError<LaravelErrorResponse>
): ApiClientError {
  const rawMessage = error.response?.data?.message;
  const message =
    typeof rawMessage === 'string' && rawMessage.trim().length > 0
      ? rawMessage
      : 'Une erreur est survenue';

  return new ApiClientError(
    message,
    error.response?.status,
    error.response?.data?.errors
  );
}

/**
 * Base API : doit rester RELATIVE (`/api`) pour passer par le proxy Next.js
 * (rewrites `/api/*` et `/sanctum/*` → backend). Toute URL absolue rendrait
 * les requêtes cross-origin et casserait la circulation des cookies
 * (session + XSRF-TOKEN) → "CSRF token mismatch" (419).
 */
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

/**
 * Instance Axios principale de l'application.
 *
 * Auth strategy : session cookie httpOnly (Sanctum stateful SPA).
 * Le token Bearer n'est JAMAIS géré côté client.
 * Le cookie httpOnly part automatiquement grâce à `withCredentials: true`.
 * Le cookie XSRF-TOKEN est lu et renvoyé en header X-XSRF-TOKEN par axios.
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true,
  // axios ≥1.7 n'attache X-XSRF-TOKEN que si la requête est jugée same-origin ;
  // on le force pour que le token parte toujours (same-origin via le proxy, y
  // compris si la page est ouverte sur un host/port différent).
  withXSRFToken: true,
});

/** Racine du proxy Next : `/api` → `''`, donc `/sanctum/csrf-cookie`. */
function csrfCookieUrl(): string {
  return `${API_BASE_URL.replace(/\/api\/?$/, '')}/sanctum/csrf-cookie`;
}

/**
 * Requis par Sanctum SPA (mode cookie) : initialise le cookie XSRF-TOKEN
 * avant toute requête stateful (login, logout, mutations).
 * Same-origin (proxy Next.js) : axios lit le cookie et envoie le header
 * automatiquement, mais cet appel garantit que le cookie existe au démarrage.
 */
export async function ensureCsrfCookie(): Promise<void> {
  await axios.get(csrfCookieUrl(), { withCredentials: true });
}

let csrfReady: Promise<void> | null = null;

/**
 * Appel automatique avant la première requête stateful (POST/PUT/DELETE).
 */
function ensureCsrfBeforeStatefulRequest(): Promise<void> | null {
  if (csrfReady) return csrfReady;
  if (typeof window === 'undefined') return null;
  csrfReady = ensureCsrfCookie().catch((error) => {
    csrfReady = null;
    return Promise.reject(error);
  });
  return csrfReady;
}

apiClient.interceptors.request.use(async (config) => {
  const method = (config.method ?? 'get').toLowerCase();
  if (method !== 'get' && method !== 'head' && method !== 'options') {
    await ensureCsrfBeforeStatefulRequest();
  }
  return config;
});

/**
 * Intercepteur RESPONSE : gère les erreurs globales Laravel
 * - 401 : session expirée / non authentifié → déconnexion + redirect
 * - 419 : CSRF token mismatch (Sanctum SPA) → régénère le cookie CSRF puis rejoue
 * - autres erreurs : normalisées et propagées
 *
 * Les endpoints d'auth (`/auth/login`, `/auth/me`, etc.) retournent leurs 401/422
 * bruts sans déclencher de redirect (l'UI gère l'erreur elle-même).
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<LaravelErrorResponse>) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean; _csrfRetry?: boolean })
      | undefined;

    if (!originalRequest) {
      return Promise.reject(normalizeApiError(error));
    }

    // --- 419 : CSRF token expiré ou manquant (Sanctum SPA) ---
    if (error.response?.status === 419 && !originalRequest._csrfRetry) {
      originalRequest._csrfRetry = true;
      try {
        await ensureCsrfCookie();
        return apiClient(originalRequest);
      } catch (csrfError) {
        return Promise.reject(
          normalizeApiError(csrfError as AxiosError<LaravelErrorResponse>)
        );
      }
    }

    // --- 401 : session expirée ou non authentifiée ---
    if (error.response?.status === 401 && !originalRequest._retry) {
      const authUrl = originalRequest.url ?? '';

      // Les endpoints d'auth gèrent leurs propres 401 sans redirect.
      if (
        authUrl.includes('/auth/login') ||
        authUrl.includes('/auth/logout') ||
        authUrl.includes('/auth/me') ||
        authUrl.includes('/auth/forgot-password') ||
        authUrl.includes('/auth/reset-password')
      ) {
        return Promise.reject(normalizeApiError(error));
      }

      // Toute autre endpoint 401 = session expirée → nettoyage + redirect
      originalRequest._retry = true;
      useAuthStore.getState().logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      return Promise.reject(normalizeApiError(error));
    }

    return Promise.reject(normalizeApiError(error));
  }
);
