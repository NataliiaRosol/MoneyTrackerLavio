import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getApiErrorCode, queryKeys } from "@/shared/api";
import { membersApi, type RemoveMemberInput } from "./members.api";

const accountMembersQueryKey = (accountId: string) =>
  [...queryKeys.members, accountId] as const;

export function useAccountMembers(accountId: string) {
  return useQuery({
    queryKey: accountMembersQueryKey(accountId),
    queryFn: () => membersApi.list(accountId),
  });
}

// Учасники є і в самому рахунку (members, isShared): з них сторінка нової транзакції пише,
// що рахунок спільний, а деталі транзакції беруть імʼя автора. Тож разом зі списком учасників
// перезапитуємо рахунок і списки рахунків; загальний баланс від учасників не залежить
function useInvalidateMembers() {
  const queryClient = useQueryClient();
  return (accountId: string) =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: accountMembersQueryKey(accountId),
      }),
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.accounts, "detail", accountId],
      }),
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.accounts, "list"],
      }),
    ]);
}

// Перезапитуємо і після помилки: MEMBER_NOT_FOUND означає, що учасник уже вийшов.
// Мутація лишається pending, доки список не оновився, тож рядок не блимає старим станом
export function useUpdateMemberRole() {
  const invalidate = useInvalidateMembers();
  return useMutation({
    mutationFn: membersApi.updateRole,
    onSettled: (_, __, { accountId }) => invalidate(accountId),
  });
}

export function useRemoveMember() {
  const invalidate = useInvalidateMembers();
  return useMutation({
    mutationFn: membersApi.remove,
    onSettled: (_, __, { accountId }) => invalidate(accountId),
  });
}

// Учасник виходить сам: той самий DELETE, що й «Закрити доступ», лише з власним userId
export function useLeaveAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RemoveMemberInput) =>
      membersApi.remove(input).catch((error: unknown) => {
        const code = getApiErrorCode(error);
        // доступу вже немає: власник закрив його чи видалив рахунок — для того, хто виходить, це те саме
        if (code === "MEMBER_NOT_FOUND" || code === "ACCOUNT_NOT_FOUND") return;
        throw error;
      }),
    onSuccess: (_, { accountId }) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.accounts,
          // сам рахунок не перезапитуємо: його сторінка встигла б показати «не знайдено» до переходу
          predicate: ({ queryKey }) =>
            !(queryKey[1] === "detail" && queryKey[2] === accountId),
        }),
        // Решту лише позначаємо застарілими, без перезапиту: сторінка рахунку ще відкрита до переходу,
        // і список транзакцій на ній блимнув би порожнім. Транзакції цього рахунку зникають і з
        // загального списку, а сам рахунок не має братися з кешу, якщо на його сторінку повернуться
        queryClient.invalidateQueries({
          queryKey: [...queryKeys.accounts, "detail", accountId],
          refetchType: "none",
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.transactions,
          refetchType: "none",
        }),
      ]),
  });
}
