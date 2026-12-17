import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { getApiErrorCode, queryKeys } from "@/shared/api";
import {
  transactionsApi,
  type ListTransactionsParams,
  type UpdateTransactionInput,
} from "./transactions.api";

export const transactionQueryKey = (id: string) =>
  [...queryKeys.transactions, "detail", id] as const;

// видалена чи чужа транзакція — 404; кривий id у посиланні бекенд відхиляє валідацією
export function isTransactionNotFound(error: unknown): boolean {
  const code = getApiErrorCode(error);
  return code === "TRANSACTION_NOT_FOUND" || code === "VALIDATION_ERROR";
}

export function useTransactions(params: ListTransactionsParams = {}) {
  return useQuery({
    queryKey: [...queryKeys.transactions, "list", params],
    queryFn: () => transactionsApi.list(params),
    // під час перемикання сторінки лишаємо попередню, щоб таблиця не зникала
    placeholderData: keepPreviousData,
  });
}

// 404 і помилку валідації не повторюємо (див. queryClient) — одразу показуємо «не знайдено»
export function useTransaction(id: string) {
  return useQuery({
    queryKey: transactionQueryKey(id),
    queryFn: () => transactionsApi.get(id),
  });
}

// будь-яка зміна транзакції зачіпає і списки транзакцій, і баланси рахунків
function useInvalidateTransactions() {
  const queryClient = useQueryClient();
  return (deletedId?: string) =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.transactions,
        // сторінка видаленої транзакції ще відкрита, поки з неї не пішли: її запит дав би 404
        predicate: ({ queryKey }) =>
          !deletedId || queryKey[2] !== deletedId || queryKey[1] !== "detail",
      }),
      // але позначаємо застарілою, щоб на повернення назад видалена транзакція не взялася з кешу
      deletedId &&
        queryClient.invalidateQueries({
          queryKey: transactionQueryKey(deletedId),
          refetchType: "none",
        }),
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts }),
    ]);
}

export function useCreateTransaction() {
  const invalidate = useInvalidateTransactions();
  return useMutation({
    mutationFn: transactionsApi.create,
    onSuccess: () => invalidate(),
  });
}

export function useUpdateTransaction() {
  const invalidate = useInvalidateTransactions();
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateTransactionInput & { id: string }) =>
      transactionsApi.update(id, input),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteTransaction() {
  const invalidate = useInvalidateTransactions();
  return useMutation({
    mutationFn: transactionsApi.remove,
    onSuccess: (_, id) => invalidate(id),
  });
}
