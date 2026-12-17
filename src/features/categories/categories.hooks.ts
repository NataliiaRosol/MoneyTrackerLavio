import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { categoriesApi, type UpdateCategoryInput } from "./categories.api";

export const categoriesQueryKey = ["categories"] as const;

export function useCategories() {
  return useQuery({
    queryKey: categoriesQueryKey,
    queryFn: categoriesApi.list,
  });
}

// порожній accountId — рахунок ще не обрано, запиту немає
export function useAccountCategories(accountId: string) {
  return useQuery({
    // під categoriesQueryKey, щоб зміна власних категорій оновлювала й ці списки
    queryKey: [...categoriesQueryKey, "account", accountId],
    queryFn: () => categoriesApi.listForAccount(accountId),
    enabled: !!accountId,
  });
}

function useInvalidateCategories() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: categoriesQueryKey });
}

export function useCreateCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: invalidate,
  });
}

export function useUpdateCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateCategoryInput & { id: string }) =>
      categoriesApi.update(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteCategory() {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: categoriesApi.remove,
    onSuccess: invalidate,
  });
}
