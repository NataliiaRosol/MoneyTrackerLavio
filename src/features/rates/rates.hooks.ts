import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api";
import { ratesApi } from "./rates.api";

// НБУ змінює курс раз на день, бекенд перевіряє щогодини — частіше питати немає сенсу
const RATES_STALE_TIME_MS = 60 * 60 * 1000;

export function useExchangeRates() {
  return useQuery({
    queryKey: queryKeys.rates,
    queryFn: ratesApi.get,
    staleTime: RATES_STALE_TIME_MS,
  });
}
