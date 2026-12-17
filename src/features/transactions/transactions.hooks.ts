import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { accountsQueryKey } from "@/features/accounts";
import { getApiErrorCode } from "@/shared/api";
import {
  transactionsApi,
  type ListTransactionsParams,
  type UpdateTransactionInput,
} from "./transactions.api";

export const transactionsQueryKey = ["transactions"] as const;

export const transactionQueryKey = (id: string) =>
  [...transactionsQueryKey, "detail", id] as const;

// видалена чи чужа транзакція — 404; кривий id у посиланні бекенд відхиляє валідацією
export function isTransactionNotFound(error: unknown): boolean {
  const code = getApiErrorCode(error);
  return code === "TRANSACTION_NOT_FOUND" || code === "VALIDATION_ERROR";
}

export function useTransactions(params: ListTransactionsParams = {}) {
  return useQuery({
    queryKey: [...transactionsQueryKey, "list", params],
    queryFn: () => transactionsApi.list(params),
    // під час перемикання сторінки лишаємо попередню, щоб таблиця не зникала
    placeholderData: keepPreviousData,
  });
}

export function useTransaction(id: string) {
  return useQuery({
    queryKey: transactionQueryKey(id),
    queryFn: () => transactionsApi.get(id),
    // від повтору транзакція не з'явиться — одразу показуємо «не знайдено»
    retry: (failureCount, error) =>
      !isTransactionNotFound(error) && failureCount < 3,
  });
}

// будь-яка зміна транзакції зачіпає і списки транзакцій, і баланси рахунків
function useInvalidateTransactions() {
  const queryClient = useQueryClient();
  return (deletedId?: string) =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: transactionsQueryKey,
        // сторінка видаленої транзакції ще відкрита, поки з неї не пішли: її запит дав би 404
        predicate: ({ queryKey }) =>
          !deletedId || queryKey[2] !== deletedId || queryKey[1] !== "detail",
      }),
      queryClient.invalidateQueries({ queryKey: accountsQueryKey }),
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
