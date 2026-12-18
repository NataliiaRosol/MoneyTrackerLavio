import type { Currency } from "@/features/accounts";
import { api, type ApiResponse } from "@/shared/api";

// останні збережені курси НБУ; бекенд оновлює їх у фоні щогодини
export type ExchangeRates = {
  // день, на який НБУ встановив курси (YYYY-MM-DD)
  date: string;
  // ціна 1 одиниці валюти в UAH
  rates: Record<Currency, string>;
};

export const ratesApi = {
  get: () =>
    api.get<ApiResponse<ExchangeRates>>("/rates").then(({ data }) => data.data),
};
