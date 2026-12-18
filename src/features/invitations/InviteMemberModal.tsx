import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getMemberRoleItems, MEMBER_ROLES } from "@/features/accounts";
import { getApiErrorCode, getErrorMessage } from "@/shared/api";
import { Field, FieldError, Form, Input, Modal, Select } from "@/shared/ui";
import { INVITE_ERROR_OVERRIDES } from "./invitations.constants";
import { useCreateInvitation } from "./invitations.hooks";
import { useTranslation } from "react-i18next";

const FORM_ID = "invite-member-form";

// бекенд так само обрізає пробіли й переводить email у нижній регістр
const inviteSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "validation.emailRequired")
    .pipe(z.email("validation.emailInvalid")),
  role: z.enum(MEMBER_ROLES),
});

type InviteValues = z.infer<typeof inviteSchema>;

const DEFAULT_VALUES: InviteValues = { email: "", role: "EDITOR" };

type InviteMemberModalProps = {
  accountId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function InviteMemberModal({
  accountId,
  open,
  onOpenChange,
}: InviteMemberModalProps) {
  const { t } = useTranslation();
  const createInvitation = useCreateInvitation();

  // модалка закривається, коли список запрошень уже перезапитано: новий рядок зʼявляється одразу
  const onSubmit = async (values: InviteValues) => {
    await createInvitation.mutateAsync({ accountId, ...values });
    onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t("invitations.invite.title")}
      description={t("invitations.invite.description")}
      confirmText={t("invitations.invite.submit")}
      formId={FORM_ID}
      confirmDisabled={createInvitation.isPending}
    >
      <InviteMemberForm onSubmit={onSubmit} />
    </Modal>
  );
}

type InviteMemberFormProps = {
  onSubmit: (values: InviteValues) => Promise<void>;
};

// окремий компонент: вміст модалки розмонтовується при закритті, тож форма щоразу порожня
function InviteMemberForm({ onSubmit }: InviteMemberFormProps) {
  const { t } = useTranslation();
  const form = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const {
    register,
    control,
    formState: { errors },
  } = form;

  const handleSubmit = async (values: InviteValues) => {
    try {
      await onSubmit(values);
    } catch (error) {
      const code = getApiErrorCode(error);

      // проблема саме в адресі: свій email або людина вже має доступ
      if (code === "CANNOT_INVITE_SELF" || code === "INVITEE_ALREADY_MEMBER") {
        form.setError(
          "email",
          { message: getErrorMessage(error) },
          { shouldFocus: true },
        );
        return;
      }

      form.setError("root", {
        message: getErrorMessage(error, INVITE_ERROR_OVERRIDES),
      });
    }
  };

  return (
    <Form id={FORM_ID} form={form} onSubmit={handleSubmit} className="gap-5">
      <Field data-invalid={!!errors.email}>
        <Input
          label={t("fields.email")}
          type="email"
          // підставляти власний email браузером тут ні до чого
          autoComplete="off"
          placeholder="name@example.com"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        <FieldError errors={[errors.email]} />
      </Field>

      <Field>
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <Select
              label={t("invitations.invite.role")}
              items={getMemberRoleItems(t)}
              name={field.name}
              value={field.value}
              onValueChange={(value) => value && field.onChange(value)}
            />
          )}
        />
      </Field>

      <FieldError errors={[errors.root]} />
    </Form>
  );
}

export { InviteMemberModal };
export type { InviteMemberModalProps };
