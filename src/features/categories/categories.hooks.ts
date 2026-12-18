import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api";
import { categoriesApi, type UpdateCategoryInput } from "./categories.api";

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: categoriesApi.list,
  });
}

// порожній accountId — рахунок ще не обрано, запиту немає
export function useAccountCategories(accountId: string) {
  return useQuery({
    // під queryKeys.categories, щоб зміна власних категорій оновлювала й ці списки
    queryKey: [...queryKeys.categories, "account", accountId],
    queryFn: () => categoriesApi.listForAccount(accountId),
    enabled: !!accountId,
  });
}

function useInvalidateCategories() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.categories });
}

export function useCreateCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: invalidate,
  });
}

// назву, іконку й колір категорії бекенд кладе і в транзакції
export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateCategoryInput & { id: string }) =>
      categoriesApi.update(id, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.categories }),
        queryClient.invalidateQueries({ queryKey: queryKeys.transactions }),
      ]),
  });
}

// транзакції не зачіпає: категорію з транзакціями бекенд видалити не дасть (CATEGORY_HAS_TRANSACTIONS)
export function useDeleteCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: categoriesApi.remove,
    onSuccess: invalidate,
  });
}
