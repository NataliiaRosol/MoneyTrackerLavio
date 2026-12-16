import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getApiErrorCode, getErrorMessage } from "@/shared/api";
import { Field, FieldError, Form, Modal, PasswordInput } from "@/shared/ui";
import { useTranslation } from "react-i18next";

const FORM_ID = "confirm-password-form";

const confirmPasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "validation.currentPasswordRequired")
    .max(128, "validation.max128"),
});

type ConfirmPasswordValues = z.infer<typeof confirmPasswordSchema>;

type ConfirmPasswordModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmText: ReactNode;
  pending?: boolean;
  // помилку з бекенду модалка покаже сама; закривати модалку після успіху — справа викликача
  onConfirm: (currentPassword: string) => Promise<void>;
};

function ConfirmPasswordModal({
  open,
  onOpenChange,
  title,
  description,
  confirmText,
  pending,
  onConfirm,
}: ConfirmPasswordModalProps) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      confirmText={confirmText}
      formId={FORM_ID}
      confirmDisabled={pending}
    >
      {/* вміст модалки монтується лише коли вона відкрита, тож поле щоразу порожнє */}
      <ConfirmPasswordForm onConfirm={onConfirm} />
    </Modal>
  );
}

type ConfirmPasswordFormProps = Pick<ConfirmPasswordModalProps, "onConfirm">;

function ConfirmPasswordForm({ onConfirm }: ConfirmPasswordFormProps) {
  const { t } = useTranslation();
  const form = useForm<ConfirmPasswordValues>({
    resolver: zodResolver(confirmPasswordSchema),
    defaultValues: { currentPassword: "" },
  });
  const {
    register,
    formState: { errors },
  } = form;

  const onSubmit = async ({ currentPassword }: ConfirmPasswordValues) => {
    try {
      await onConfirm(currentPassword);
    } catch (error) {
      if (getApiErrorCode(error) === "INVALID_PASSWORD") {
        form.setError(
          "currentPassword",
          { message: getErrorMessage(error) },
          { shouldFocus: true },
        );
        return;
      }
      // PASSWORD_NOT_SET (акаунт через Google), PASSWORD_UNCHANGED, EMAIL_TAKEN та інші
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <Form id={FORM_ID} form={form} onSubmit={onSubmit} className="gap-5">
      <Field data-invalid={!!errors.currentPassword}>
        <PasswordInput
          label={t("settings.currentPassword")}
          autoComplete="current-password"
          placeholder={t("settings.currentPasswordPlaceholder")}
          aria-invalid={!!errors.currentPassword}
          {...register("currentPassword")}
        />
        <FieldError errors={[errors.currentPassword]} />
      </Field>

      <FieldError errors={[errors.root]} />
    </Form>
  );
}

export { ConfirmPasswordModal };
export type { ConfirmPasswordModalProps };
