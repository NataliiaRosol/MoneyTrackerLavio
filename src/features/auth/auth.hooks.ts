import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getApiErrorCode, queryKeys, useSession } from "@/shared/api";
import { authApi, type AuthResponse } from "./auth.api";

export function useMe() {
  const isAuthenticated = useSession(
    (state) => state.status === "authenticated",
  );

  return useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
    enabled: isAuthenticated,
  });
}

// login, register і demoLogin повертають юзера одразу — кладемо його в кеш, щоб не робити зайвий /me
function useStartSession() {
  const queryClient = useQueryClient();

  return ({ user, accessToken }: AuthResponse) => {
    queryClient.setQueryData(queryKeys.me, user);
    useSession.getState().setAccessToken(accessToken);
  };
}

export function useLogin() {
  const startSession = useStartSession();
  return useMutation({ mutationFn: authApi.login, onSuccess: startSession });
}

export function useRegister() {
  const startSession = useStartSession();
  return useMutation({ mutationFn: authApi.register, onSuccess: startSession });
}

export function useDemoLogin() {
  const startSession = useStartSession();
  return useMutation({
    mutationFn: authApi.demoLogin,
    onSuccess: startSession,
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => useSession.getState().clear(),
  });
}

export function useVerifyEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.verifyEmail,
    // бекенд юзера не повертає, тож перезапитуємо /me і чекаємо на нього:
    // інакше RequireAuth за старим emailVerifiedAt відкинув би назад на «Перевірте пошту»
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: authApi.forgotPassword });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: authApi.resetPassword,
    // якщо в цьому браузері була сесія, вона вже відкликана: без clear GuestOnly не пустив би на /login
    onSuccess: () => useSession.getState().clear(),
  });
}

export function useResendVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.resendVerification,
    // EMAIL_ALREADY_VERIFIED — пошту вже підтвердили (напр. в іншій вкладці): свіжий /me сам прибере екран підтвердження
    onError: (error) => {
      if (getApiErrorCode(error) === "EMAIL_ALREADY_VERIFIED") {
        return queryClient.invalidateQueries({ queryKey: queryKeys.me });
      }
    },
  });
}
