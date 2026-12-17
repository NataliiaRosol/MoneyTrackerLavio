import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "@/features/auth";
import { queryKeys } from "@/shared/api";
import { settingsApi } from "./settings.api";

// бекенд повертає оновленого юзера — кладемо його в кеш замість повторного /me
function useSetMe() {
  const queryClient = useQueryClient();
  return (user: User) => queryClient.setQueryData(queryKeys.me, user);
}

// імʼя й email юзера бекенд кладе і в рахунки (власник, учасники), і в списки учасників,
// а імʼя — ще й в авторів транзакцій
function useSetMeEverywhere() {
  const queryClient = useQueryClient();
  const setMe = useSetMe();
  return (user: User) => {
    setMe(user);
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.accounts }),
      queryClient.invalidateQueries({ queryKey: queryKeys.members }),
      queryClient.invalidateQueries({ queryKey: queryKeys.transactions }),
    ]);
  };
}

export function useUpdateProfile() {
  const setMeEverywhere = useSetMeEverywhere();
  return useMutation({
    mutationFn: settingsApi.updateProfile,
    onSuccess: setMeEverywhere,
  });
}

export function useSetDefaultAccount() {
  const setMe = useSetMe();
  return useMutation({
    mutationFn: settingsApi.setDefaultAccount,
    onSuccess: setMe,
  });
}

export function useChangeEmail() {
  const setMeEverywhere = useSetMeEverywhere();
  return useMutation({
    mutationFn: settingsApi.changeEmail,
    onSuccess: setMeEverywhere,
  });
}

export function useChangePassword() {
  return useMutation({ mutationFn: settingsApi.changePassword });
}
