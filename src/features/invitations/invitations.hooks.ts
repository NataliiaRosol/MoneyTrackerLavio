import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accountsQueryKey } from "@/features/accounts";
import { invitationsApi } from "./invitations.api";

export const invitationsQueryKey = ["invitations"] as const;
const incomingQueryKey = [...invitationsQueryKey, "incoming"] as const;
const sentQueryKey = [...invitationsQueryKey, "sent"] as const;
const accountInvitationsQueryKey = (accountId: string) =>
  [...invitationsQueryKey, "account", accountId] as const;

export function useIncomingInvitations() {
  return useQuery({
    queryKey: incomingQueryKey,
    queryFn: invitationsApi.listIncoming,
  });
}

// нові спершу; запрошень до архівних рахунків бекенд не віддає
export function useSentInvitations() {
  return useQuery({
    queryKey: sentQueryKey,
    queryFn: invitationsApi.listSent,
  });
}

// Після прийняття чи відхилення запрошення зникає. Перезапитуємо і після помилки:
// INVITATION_NOT_FOUND, ACCOUNT_ARCHIVED і ALREADY_HAS_ACCESS означають, що його вже немає
export function useAcceptInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: invitationsApi.accept,
    onSettled: (account) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: incomingQueryKey }),
        // новий спільний рахунок має зʼявитися в списках
        account &&
          queryClient.invalidateQueries({ queryKey: accountsQueryKey }),
      ]),
  });
}

export function useDeclineInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: invitationsApi.decline,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: incomingQueryKey }),
  });
}

// лише для власника; нові спершу
export function useAccountInvitations(accountId: string) {
  return useQuery({
    queryKey: accountInvitationsQueryKey(accountId),
    queryFn: () => invitationsApi.listForAccount(accountId),
  });
}

// і нове запрошення, і повторне надсилання: те саме запрошення мають показати обидва списки
function useInvalidateSentInvitations() {
  const queryClient = useQueryClient();
  return (accountId: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: sentQueryKey }),
      queryClient.invalidateQueries({
        queryKey: accountInvitationsQueryKey(accountId),
      }),
    ]);
}

// Перезапитуємо і після помилки: INVITEE_ALREADY_MEMBER на повторному надсиланні означає,
// що запрошення вже прийняли і його рядок має зникнути
export function useCreateInvitation() {
  const invalidate = useInvalidateSentInvitations();
  return useMutation({
    mutationFn: invitationsApi.create,
    onSettled: (_, __, { accountId }) => invalidate(accountId),
  });
}

// INVITATION_NOT_FOUND — запрошення вже прийняли чи відхилили: рядок теж має зникнути
export function useCancelInvitation() {
  const invalidate = useInvalidateSentInvitations();
  return useMutation({
    mutationFn: invitationsApi.cancel,
    onSettled: (_, __, { accountId }) => invalidate(accountId),
  });
}
