import { useId, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getApiErrorCode, getErrorMessage } from "@/shared/api";
import { ICON_NAMES, type IconName } from "@/shared/icons";
import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  Form,
  Input,
  Modal,
  Select,
} from "@/shared/ui";
import { CURRENCIES } from "./accounts.api";
import {
  ACCOUNT_TYPE_ICON_NAMES,
  accountNameSchema,
  getCurrencyItems,
  getAccountTypeByIcon,
} from "./accounts.constants";
import { useCreateAccount } from "./accounts.hooks";
import { AccountIconPicker } from "./AccountIconPicker";
import { useTranslation } from "react-i18next";

const FORM_ID = "create-account-form";

const accountSchema = z.object({
  name: accountNameSchema,
  icon: z.enum(ICON_NAMES),
  currency: z.enum(CURRENCIES),
  initialBalance: z
    .string()
    .transform((value) => value.replace(/\s/g, "").replace(",", ".") || "0")
    .pipe(
      z.string().regex(/^-?\d{1,15}(\.\d{1,2})?$/, "validation.amountFormat"),
    ),
  includeInTotal: z.boolean(),
});

type AccountFormInput = z.input<typeof accountSchema>;
type AccountFormValues = z.output<typeof accountSchema>;

const DEFAULT_VALUES: AccountFormInput = {
  name: "",
  icon: ACCOUNT_TYPE_ICON_NAMES.CARD,
  currency: "UAH",
  initialBalance: "0,00",
  includeInTotal: true,
};

function includeInTotalByIcon(icon: IconName): boolean {
  return getAccountTypeByIcon(icon) !== "SAVINGS";
}

type CreateAccountModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function CreateAccountModal({ open, onOpenChange }: CreateAccountModalProps) {
  const { t } = useTranslation();
  const createAccount = useCreateAccount();

  const onSubmit = async (values: AccountFormValues) => {
    await createAccount.mutateAsync({
      ...values,
      type: getAccountTypeByIcon(values.icon),
    });
    onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t("accounts.create.title")}
      description={t("accounts.create.description")}
      confirmText={t("accounts.create.submit")}
      formId={FORM_ID}
      confirmDisabled={createAccount.isPending}
    >
      <CreateAccountForm onSubmit={onSubmit} />
    </Modal>
  );
}

type CreateAccountFormProps = {
  onSubmit: (values: AccountFormValues) => Promise<void>;
};

function CreateAccountForm({ onSubmit }: CreateAccountFormProps) {
  const { t } = useTranslation();
  const form = useForm<AccountFormInput, unknown, AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: DEFAULT_VALUES,
  });
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = form;
  const currency = useWatch({ control, name: "currency" });
  const includeInTotalId = useId();
  const [includeInTotalTouched, setIncludeInTotalTouched] = useState(false);

  const handleSubmit = async (values: AccountFormValues) => {
    try {
      await onSubmit(values);
    } catch (error) {
      if (getApiErrorCode(error) === "ACCOUNT_NAME_TAKEN") {
        form.setError("name", { message: getErrorMessage(error) });
        return;
      }
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <Form id={FORM_ID} form={form} onSubmit={handleSubmit} className="gap-5">
      <Field data-invalid={!!errors.name}>
        <Input
          label={t("accounts.create.name")}
          autoComplete="off"
          placeholder={t("accounts.settings.namePlaceholder")}
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        <FieldError errors={[errors.name]} />
      </Field>

      <Controller
        control={control}
        name="icon"
        render={({ field }) => (
          <AccountIconPicker
            value={field.value}
            onChange={(icon) => {
              field.onChange(icon);
              if (!includeInTotalTouched)
                setValue("includeInTotal", includeInTotalByIcon(icon));
            }}
          />
        )}
      />

      <Field>
        <Controller
          control={control}
          name="currency"
          render={({ field }) => (
            <Select
              label={t("accounts.currency")}
              items={getCurrencyItems(t)}
              name={field.name}
              value={field.value}
              onValueChange={(value) => value && field.onChange(value)}
            />
          )}
        />
      </Field>

      <Field data-invalid={!!errors.initialBalance}>
        <Input
          label={t("accounts.create.initialBalance")}
          inputMode="decimal"
          autoComplete="off"
          suffix={currency}
          hint={t("accounts.create.initialBalanceHint")}
          aria-invalid={!!errors.initialBalance}
          {...register("initialBalance")}
        />
        <FieldError errors={[errors.initialBalance]} />
      </Field>

      <Controller
        control={control}
        name="includeInTotal"
        render={({ field }) => (
          <Field orientation="horizontal">
            <Checkbox
              id={includeInTotalId}
              name={field.name}
              checked={field.value}
              onCheckedChange={(checked) => {
                setIncludeInTotalTouched(true);
                field.onChange(checked);
              }}
              inputRef={field.ref}
            />
            <FieldContent>
              <FieldLabel htmlFor={includeInTotalId} className="text-ink">
                {t("accounts.create.includeInTotal")}
              </FieldLabel>
              <FieldDescription className="text-12">
                {t("accounts.create.includeInTotalHint")}
              </FieldDescription>
            </FieldContent>
          </Field>
        )}
      />

      <FieldError errors={[errors.root]} />
    </Form>
  );
}

export { CreateAccountModal };
export type { CreateAccountModalProps };
