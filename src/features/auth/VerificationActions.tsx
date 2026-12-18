import { useNavigate } from "react-router-dom";
import { getErrorMessage } from "@/shared/api";
import { Button, Text } from "@/shared/ui";
import { useLogout, useResendVerification } from "./auth.hooks";
import { useTranslation } from "react-i18next";

// кнопки для залогіненого юзера з непідтвердженою поштою: «Перевірте пошту» і «Посилання не діє»
function VerificationActions() {
  const { t } = useTranslation();
  const resend = useResendVerification();
  const logout = useLogout();
  const navigate = useNavigate();

  // із живою сесією GuestOnly на /login одразу відкинув би назад, тож спершу виходимо
  const backToLogin = () => {
    logout.mutate(undefined, {
      onSettled: () => navigate("/login", { replace: true }),
    });
  };

  return (
    <>
      <Button
        variant="active"
        disabled={resend.isPending}
        onClick={() => resend.mutate()}
      >
        {t("auth.verification.resend")}
      </Button>
      <Button disabled={logout.isPending} onClick={backToLogin}>
        {t("auth.backToLogin")}
      </Button>

      {resend.isSuccess && (
        <Text role="status" size="xs" color="teal">
          {t("auth.verification.resent")}
        </Text>
      )}
      {resend.isError && (
        <Text role="alert" size="xs" color="rose">
          {getErrorMessage(resend.error)}
        </Text>
      )}
    </>
  );
}

export { VerificationActions };
