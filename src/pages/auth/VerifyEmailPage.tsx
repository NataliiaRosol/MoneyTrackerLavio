import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import { useMe, useVerifyEmail, VerificationActions } from "@/features/auth";
import {
  getApiErrorCode,
  getErrorMessage,
  useSession,
  type ApiErrorCode,
} from "@/shared/api";
import {
  Button,
  buttonVariants,
  InfoNote,
  Loader,
  StatusScreen,
} from "@/shared/ui";
import badgeCheckIcon from "@/shared/icons/badge-check.png";
import brokenLinkIcon from "@/shared/icons/broken-link.png";
import { Trans, useTranslation } from "react-i18next";

// бекенд віддає одну помилку на «немає / прострочене / вже використане», щоб не підказувати, що саме не так
// VALIDATION_ERROR — токен з посилання зіпсований і не пройшов схему бекенду
const INVALID_LINK_CODES: ApiErrorCode[] = [
  "INVALID_VERIFICATION_LINK",
  "VALIDATION_ERROR",
];

const loginLinkClassName = buttonVariants({ variant: "active" });

const EMAIL_ADDRESS = <span className="font-medium text-ink wrap-anywhere" />;

// email є лише в залогіненого юзера: бекенд на підтвердження відповідає 204 без тіла
type EmailProps = { email?: string };

function EmailVerified({ email }: EmailProps) {
  const { t } = useTranslation();
  return (
    <StatusScreen
      fullScreen={false}
      visual={<img src={badgeCheckIcon} alt="" aria-hidden />}
      title={t("auth.verifyEmail.verifiedTitle")}
      description={
        <>
          {email && (
            <>
              <Trans
                i18nKey="auth.verifyEmail.verifiedAddress"
                values={{ email }}
                components={{ email: EMAIL_ADDRESS }}
              />{" "}
            </>
          )}
          {t("auth.verifyEmail.verifiedDescription")}
        </>
      }
      // залогіненого GuestOnly з /login одразу пропустить на головну
      actions={
        <Link to="/login" replace className={loginLinkClassName}>
          {t("auth.goToLogin")}
        </Link>
      }
      footnote={t("auth.verifyEmail.footnote")}
    />
  );
}

function LinkExpired({ email }: EmailProps) {
  const { t } = useTranslation();
  return (
    <StatusScreen
      fullScreen={false}
      visual={<img src={brokenLinkIcon} alt="" aria-hidden />}
      title={t("auth.linkExpiredTitle")}
      description={
        <>
          {t("auth.verifyEmail.expiredDescription")}{" "}
          {email ? (
            <>
              <Trans
                i18nKey="auth.verifyEmail.sendNewTo"
                values={{ email }}
                components={{ email: EMAIL_ADDRESS }}
              />
            </>
          ) : (
            t("auth.verifyEmail.logInToResend")
          )}
        </>
      }
      // повторне надсилання бекенд дозволяє лише із сесією; гостя після входу
      // RequireAuth сам приведе на «Перевірте пошту», де є ця кнопка
      actions={
        email ? (
          <VerificationActions />
        ) : (
          <Link to="/login" replace className={loginLinkClassName}>
            {t("auth.goToLogin")}
          </Link>
        )
      }
      footnote={t("auth.verifyEmail.footnote")}
    >
      <InfoNote className="mt-6 w-full text-left">
        {t("auth.verifyEmail.newLinkNote")}
      </InfoNote>
    </StatusScreen>
  );
}

// мережа або 5xx: посилання, найімовірніше, ще живе — не кажемо, що воно не діє
function VerificationFailed({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  return (
    <StatusScreen
      fullScreen={false}
      visual={
        <span
          aria-hidden
          className="flex size-10 items-center justify-center rounded-full bg-rose-pale text-rose"
        >
          <TriangleAlert className="size-5" />
        </span>
      }
      title={t("auth.verifyEmail.failedTitle")}
      description={getErrorMessage(error)}
      actions={
        <Button variant="active" onClick={onRetry}>
          {t("auth.verifyEmail.retry")}
        </Button>
      }
    />
  );
}

// сюди веде посилання з листа: /verify-email?token=…
function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const sessionStatus = useSession((state) => state.status);
  const { data: user, isPending: isUserPending } = useMe();
  const { mutate: verifyEmail, status, error } = useVerifyEmail();
  const submittedToken = useRef<string | null>(null);

  useEffect(() => {
    // посилання одноразове, а StrictMode запускає ефект двічі: другий запит отримав би 400
    if (!token || submittedToken.current === token) return;
    submittedToken.current = token;
    verifyEmail(token);
  }, [token, verifyEmail]);

  // чекаємо і на /me: від нього залежить адреса в тексті та чи можна надіслати лист повторно
  const isUserLoading =
    sessionStatus === "pending" ||
    (sessionStatus === "authenticated" && isUserPending);
  const isVerifying = !!token && (status === "idle" || status === "pending");

  if (isUserLoading || isVerifying) return <Loader />;

  // вже підтверджена пошта — це й повторний перехід за використаним посиланням
  if (status === "success" || user?.emailVerifiedAt) {
    return <EmailVerified email={user?.email} />;
  }

  if (token && error && !INVALID_LINK_CODES.includes(getApiErrorCode(error))) {
    return (
      <VerificationFailed error={error} onRetry={() => verifyEmail(token)} />
    );
  }

  return <LinkExpired email={user?.email} />;
}

export default VerifyEmailPage;
