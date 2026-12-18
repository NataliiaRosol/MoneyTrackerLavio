import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Button,
  Card,
  Field,
  FieldDescription,
  FieldError,
  Form,
  PasswordInput,
  Text,
} from "@/shared/ui";
import { ConfirmPasswordModal } from "./ConfirmPasswordModal";
import { useChangePassword } from "./settings.hooks";
import { useTranslation } from "react-i18next";

// ті самі правила, що й при реєстрації
const passwordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "validation.passwordMin")
      .max(128, "validation.max128")
      .regex(/\p{L}/u, "validation.passwordLetter")
      .regex(/\d/, "validation.passwordDigit"),
    confirmPassword: z.string().min(1, "validation.confirmPasswordRequired"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "validation.passwordsMismatch",
    path: ["confirmPassword"],
  });

type PasswordValues = z.infer<typeof passwordSchema>;

function PasswordCard() {
  const { t } = useTranslation();
  const changePassword = useChangePassword();
  const form = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const {
    register,
    formState: { errors, isDirty },
  } = form;
  const hintId = useId();
  // новий пароль чекає на підтвердження поточним
  const [pendingPassword, setPendingPassword] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const onSubmit = ({ newPassword }: PasswordValues) => {
    setSaved(false);
    setPendingPassword(newPassword);
  };

  const onConfirmPassword = async (currentPassword: string) => {
    if (!pendingPassword) return;

    await changePassword.mutateAsync({
      currentPassword,
      newPassword: pendingPassword,
    });
    setPendingPassword(null);
    form.reset();
    setSaved(true);
  };

  return (
    <Card>
      <Form form={form} onSubmit={onSubmit} className="gap-5">
        <h2 className="text-16 font-semibold text-ink">
          {t("settings.password.title")}
        </h2>

        <div className="flex flex-col gap-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.newPassword}>
              <PasswordInput
                label={t("fields.password")}
                autoComplete="new-password"
                placeholder={t("settings.password.newPlaceholder")}
                aria-invalid={!!errors.newPassword}
                aria-describedby={hintId}
                {...register("newPassword")}
              />
              <FieldError errors={[errors.newPassword]} />
            </Field>

            <Field data-invalid={!!errors.confirmPassword}>
              <PasswordInput
                label={t("settings.password.confirm")}
                autoComplete="new-password"
                placeholder={t("auth.register.confirmPasswordPlaceholder")}
                aria-invalid={!!errors.confirmPassword}
                {...register("confirmPassword")}
              />
              <FieldError errors={[errors.confirmPassword]} />
            </Field>
          </div>

          <FieldDescription id={hintId} className="text-12">
            {t("fields.passwordHint")}
          </FieldDescription>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
          {saved && !isDirty && (
            <Text role="status" size="xs" color="teal">
              {t("settings.password.updated")}
            </Text>
          )}
          <Button
            type="submit"
            variant="active"
            disabled={!isDirty || changePassword.isPending}
            className="h-11 w-full sm:w-48"
          >
            {t("settings.password.submit")}
          </Button>
        </div>
      </Form>

      <ConfirmPasswordModal
        open={pendingPassword !== null}
        onOpenChange={(open) => !open && setPendingPassword(null)}
        title={t("settings.password.confirmTitle")}
        description={t("settings.password.confirmDescription")}
        confirmText={t("settings.password.confirmSubmit")}
        pending={changePassword.isPending}
        onConfirm={onConfirmPassword}
      />
    </Card>
  );
}

export { PasswordCard };
