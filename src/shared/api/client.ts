import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { getStoredLanguage } from "@/shared/i18n";
import { useSession } from "./session.store";

export type ApiResponse<T> = { success: true; data: T };

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

// списки з пагінацією: бекенд кладе meta поруч із data
export type PaginatedResponse<T> = ApiResponse<T[]> & { meta: PaginationMeta };

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const { accessToken } = useSession.getState();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  // бекенд за цим заголовком обирає мову листів (верифікація, скидання пароля)
  config.headers["Accept-Language"] = getStoredLanguage();
  return config;
});

// бекенд відхилив refresh cookie: її немає, вона прострочена чи відкликана
function isSessionRejected(error: unknown) {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  return status === 401 || status === 403;
}

let refreshPromise: Promise<string> | null = null;

// бекенд ротує refresh token, тому всі паралельні 401 чекають на один спільний refresh
function refreshAccessToken() {
  refreshPromise ??= api
    .post<ApiResponse<{ accessToken: string }>>("/auth/refresh")
    .then(({ data }) => {
      useSession.getState().setAccessToken(data.data.accessToken);
      return data.data.accessToken;
    })
    .catch((error: unknown) => {
      // збій мережі чи 5xx нічого не каже про cookie — сесію скидаємо, лише коли її відхилив бекенд
      if (isSessionRejected(error)) useSession.getState().clear();
      throw error;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

// старт застосунку і повтор з екрана «немає з'єднання»: відновлюємо сесію з refresh cookie.
// 401/403 — статус "guest"; інша помилка — "unavailable", і guards пропонують повторити
export function restoreSession(): Promise<void> {
  return refreshAccessToken().then(
    () => {},
    (error: unknown) => {
      if (!isSessionRejected(error)) useSession.getState().markUnavailable();
    },
  );
}

const SKIP_REFRESH_URLS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
];

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetryableRequestConfig | undefined;

  if (
    error.response?.status !== 401 ||
    !config ||
    config._retry ||
    SKIP_REFRESH_URLS.includes(config.url ?? "")
  ) {
    throw error;
  }

  config._retry = true;
  const accessToken = await refreshAccessToken();
  config.headers.Authorization = `Bearer ${accessToken}`;
  return api(config);
});
