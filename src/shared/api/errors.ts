import axios from "axios";
import type { ParseKeys } from "i18next";
import i18n from "@/shared/i18n";
import type { ApiErrorCode } from "./errorCodes";

type ApiErrorBody = {
  success: false;
  error: { code: ApiErrorCode; message: string; details?: unknown };
};

export function getApiErrorCode(error: unknown): ApiErrorCode {
  if (!axios.isAxiosError<ApiErrorBody>(error)) return "UNKNOWN";
  if (!error.response) return "NETWORK_ERROR";
  return error.response.data?.error?.code ?? "UNKNOWN";
}

// ключ перекладу замість errors.<CODE>, коли в конкретному місці потрібен інший текст
export type ErrorMessageOverrides = Partial<Record<ApiErrorCode, ParseKeys>>;

// message з бекенду англійською й для розробників, тож текст беремо з перекладів за кодом:
// спершу ключ із overrides, далі errors.<CODE>, а для коду без перекладу — errors.UNKNOWN
export function getErrorMessage(
  error: unknown,
  overrides: ErrorMessageOverrides = {},
): string {
  const code = getApiErrorCode(error);
  const key = overrides[code] ?? `errors.${code}`;
  return i18n.exists(key) ? i18n.t(key as ParseKeys) : i18n.t("errors.UNKNOWN");
}
