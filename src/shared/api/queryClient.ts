import axios from "axios";
import { MutationCache, QueryClient } from "@tanstack/react-query";
import { getApiErrorCode } from "./errors";
import { useSession } from "./session.store";

// свої зміни мутації інвалідовують одразу, а от зміни інших учасників спільного рахунку
// побачимо не пізніше ніж через стільки, при відкритті сторінки чи поверненні у вкладку
const STALE_TIME_MS = 30 * 1000;

const MAX_RETRIES = 3;

function getStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

// повтор рятує лише від збою мережі чи сервера; 4xx — відповідь на сам запит, повтор її не змінить
function isTransientError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  const status = getStatus(error);
  return status === undefined || status >= 500;
}

// Помилки мутацій показують самі форми й модалки, текст беруть за кодом із бекенду.
// Тут ловимо те, чого код не пояснює: збій сервера чи відповідь без коду (найімовірніше, баг)
function isUnexpectedError(error: unknown): boolean {
  return getApiErrorCode(error) === "UNKNOWN" || (getStatus(error) ?? 0) >= 500;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: STALE_TIME_MS,
      retry: (failureCount, error) =>
        failureCount < MAX_RETRIES && isTransientError(error),
    },
  },
  mutationCache: new MutationCache({
    // одне місце для неочікуваних помилок: сюди ж згодом підключається моніторинг
    onError: (error) => {
      if (isUnexpectedError(error)) console.error("Mutation failed", error);
    },
  }),
});

// після logout або невдалого refresh прибираємо з кешу дані попереднього юзера
useSession.subscribe((state, prevState) => {
  if (prevState.status === "authenticated" && state.status === "guest") {
    queryClient.clear();
  }
});
