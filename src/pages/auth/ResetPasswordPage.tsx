import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useResetPassword } from "@/features/auth";
import {
  getApiErrorCode,
  getErrorMessage,
  type ApiErrorCode,
} from "@/shared/api";
import {
  Button,
  buttonVariants,
  Field,
  FieldDescription,
  FieldError,
  Form,
  InfoNote,
  PasswordInput,
  StatusScreen,
  Text,
} from "@/shared/ui";
import shieldCheckIcon from "@/shared/icons/shield-check.png";
import brokenLinkIcon from "@/shared/icons/broken-link.png";
import { Trans, useTranslation } from "react-i18next";

// ті самі правила, що й при реєстрації
const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "validation.passwordMin")
      .max(128, "validation.max128")
      .regex(/\p{L}/u, "validation.passwordLetter")
      .regex(/\d/, "validation.passwordDigit"),
    confirmPassword: z.string().min(1, "validation.confirmPasswordRequired"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "validation.passwordsMismatch",
    path: ["confirmPassword"],
  });

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

// бекенд віддає одну помилку на «немає / прострочене / вже використане»;
// пароль уже перевірений на клієнті, тож VALIDATION_ERROR — це теж зіпсований токен
// VALIDATION_ERROR — токен з посилання зіпсований і не пройшов схему бекенду
const INVALID_LINK_CODES: ApiErrorCode[] = [
  "INVALID_RESET_LINK",
  "VALIDATION_ERROR",
];

const activeLinkClassName = buttonVariants({ variant: "active" });
const defaultLinkClassName = buttonVariants();

type Status = "form" | "success" | "invalid-link";

// сюди веде посилання з листа: /reset-password?token=…&email=…
function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  // лише для тексту: чий пароль змінюється, вирішує токен
  const email = searchParams.get("email");
  const [status, setStatus] = useState<Status>("form");

  if (status === "success") return <PasswordChanged />;
  if (!token || status === "invalid-link") return <LinkExpired />;

  return (
    <ResetPasswordForm
      token={token}
      email={email}
      onSuccess={() => setStatus("success")}
      onInvalidLink={() => setStatus("invalid-link")}
    />
  );
}

type ResetPasswordFormProps = {
  token: string;
  email: string | null;
  onSuccess: () => void;
  onInvalidLink: () => void;
};

function ResetPasswordForm({
  token,
  email,
  onSuccess,
  onInvalidLink,
}: ResetPasswordFormProps) {
  const { t } = useTranslation();
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });
  const {
    register,
    formState: { errors, isSubmitting },
  } = form;
  const resetPassword = useResetPassword();
  const hintId = useId();

  const onSubmit = async ({ password }: ResetPasswordValues) => {
    try {
      await resetPassword.mutateAsync({ token, password });
      onSuccess();
    } catch (error) {
      if (INVALID_LINK_CODES.includes(getApiErrorCode(error))) {
        onInvalidLink();
        return;
      }
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2">
        <Text as="h1" size="xl" weight="semibold" className="text-ink">
          {t("auth.resetPassword.title")}
        </Text>
        <Text size="sm" className="text-muted">
          {email ? (
            <Trans
              i18nKey="auth.resetPassword.subtitleFor"
              values={{ email }}
              components={{
                email: <span className="font-medium text-ink wrap-anywhere" />,
              }}
            />
          ) : (
            t("auth.resetPassword.subtitle")
          )}
        </Text>
      </div>

      <Form form={form} onSubmit={onSubmit} className="mt-5.5 gap-5.5">
        <Field data-invalid={!!errors.password}>
          <PasswordInput
            label={t("auth.resetPassword.newPassword")}
            autoComplete="new-password"
            placeholder={t("auth.register.passwordPlaceholder")}
            aria-invalid={!!errors.password}
            aria-describedby={hintId}
            {...register("password")}
          />
          <FieldError errors={[errors.password]} />
          <FieldDescription id={hintId}>
            {t("fields.passwordHint")}
          </FieldDescription>
        </Field>

        <Field data-invalid={!!errors.confirmPassword}>
          <PasswordInput
            label={t("auth.resetPassword.confirmPassword")}
            autoComplete="new-password"
            placeholder={t("auth.register.confirmPasswordPlaceholder")}
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
          <FieldError errors={[errors.confirmPassword]} />
        </Field>

        <InfoNote>{t("auth.resetPassword.sessionsNote")}</InfoNote>

        <FieldError errors={[errors.root]} />

        <Button type="submit" variant="active" disabled={isSubmitting}>
          {t("auth.resetPassword.submit")}
        </Button>
      </Form>
    </div>
  );
}

function PasswordChanged() {
  const { t } = useTranslation();
  return (
    <StatusScreen
      fullScreen={false}
      visual={<img src={shieldCheckIcon} alt="" aria-hidden />}
      title={t("auth.resetPassword.changedTitle")}
      description={t("auth.resetPassword.changedDescription")}
      actions={
        <Link to="/login" replace className={activeLinkClassName}>
          {t("auth.login.submit")}
        </Link>
      }
    />
  );
}

function LinkExpired() {
  const { t } = useTranslation();
  return (
    <StatusScreen
      fullScreen={false}
      visual={<img src={brokenLinkIcon} alt="" aria-hidden />}
      title={t("auth.linkExpiredTitle")}
      description={t("auth.resetPassword.expiredDescription")}
      actions={
        <>
          <Link to="/forgot-password" replace className={activeLinkClassName}>
            {t("auth.resetPassword.sendNewLink")}
          </Link>
          <Link to="/login" replace className={defaultLinkClassName}>
            {t("auth.backToLogin")}
          </Link>
        </>
      }
    />
  );
}

export default ResetPasswordPage;
