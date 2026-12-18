import { useMe, VerificationActions } from "@/features/auth";
import { InfoNote, StatusScreen } from "@/shared/ui";
import mailCheckIcon from "@/shared/icons/mail-check.png";
import { Trans, useTranslation } from "react-i18next";

// сюди RequireAuth відправляє юзера з непідтвердженою поштою: після реєстрації, логіну чи зміни email.
// UnverifiedOnly гарантує, що /me уже завантажений
function CheckEmailPage() {
  const { t } = useTranslation();
  const { data: user } = useMe();

  if (!user) return null;

  return (
    <StatusScreen
      fullScreen={false}
      visual={<img src={mailCheckIcon} alt="" aria-hidden />}
      title={t("auth.checkEmail.title")}
      description={
        <Trans
          i18nKey="auth.checkEmail.description"
          values={{ email: user.email }}
          components={{
            email: <span className="font-medium text-ink wrap-anywhere" />,
          }}
        />
      }
      actions={<VerificationActions />}
    >
      <InfoNote className="mt-6 w-full text-left">
        {t("auth.checkEmail.note")}
      </InfoNote>
    </StatusScreen>
  );
}

export default CheckEmailPage;
