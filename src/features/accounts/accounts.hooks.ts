import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api";
import {
  accountsApi,
  type ListAccountsParams,
  type UpdateAccountInput,
} from "./accounts.api";

const accountQueryKey = (id: string) =>
  [...queryKeys.accounts, "detail", id] as const;

export function useAccounts(params: ListAccountsParams = {}) {
  return useQuery({
    queryKey: [...queryKeys.accounts, "list", params],
    queryFn: () => accountsApi.list(params),
  });
}

export function useTotalBalance() {
  return useQuery({
    queryKey: [...queryKeys.accounts, "total"],
    queryFn: accountsApi.total,
  });
}

// чужий чи видалений рахунок — 404, і повтору не буде: одразу показуємо «не знайдено»
export function useAccount(id: string) {
  return useQuery({
    queryKey: accountQueryKey(id),
    queryFn: () => accountsApi.get(id),
  });
}

export function useCreateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: accountsApi.create,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts }),
  });
}

// назву, валюту, іконку й колір рахунку бекенд кладе і в транзакції, і в надіслані запрошення;
// архівний рахунок ще й зникає зі списку надісланих запрошень
export function useUpdateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateAccountInput & { id: string }) =>
      accountsApi.update(id, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.accounts }),
        queryClient.invalidateQueries({ queryKey: queryKeys.transactions }),
        queryClient.invalidateQueries({ queryKey: queryKeys.invitations }),
      ]),
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: accountsApi.remove,
    onSuccess: (_, id) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.accounts,
          // сам видалений рахунок не перезапитуємо: його сторінка встигла б показати «не знайдено» до переходу
          predicate: ({ queryKey }) =>
            !(queryKey[1] === "detail" && queryKey[2] === id),
        }),
        // Решту лише позначаємо застарілими, без перезапиту: сторінка рахунку ще відкрита до переходу,
        // і список транзакцій на ній блимнув би порожнім. Транзакції й запрошення бекенд видаляє
        // разом із рахунком, а сам рахунок не має братися з кешу, якщо на його сторінку повернуться
        queryClient.invalidateQueries({
          queryKey: accountQueryKey(id),
          refetchType: "none",
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.transactions,
          refetchType: "none",
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.invitations,
          refetchType: "none",
        }),
        // бекенд обнуляє рахунок за замовчуванням, якщо видалили саме його
        queryClient.invalidateQueries({ queryKey: queryKeys.me }),
      ]),
  });
}
