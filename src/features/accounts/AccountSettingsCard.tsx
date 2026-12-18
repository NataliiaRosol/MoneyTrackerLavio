import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { z } from "zod";
import { getApiErrorCode, getErrorMessage } from "@/shared/api";
import {
  Button,
  Card,
  Field,
  FieldDescription,
  FieldError,
  Form,
  Input,
  Select,
  Text,
} from "@/shared/ui";
import { CURRENCIES, type AccountDetails } from "./accounts.api";
import {
  accountNameSchema,
  CURRENCY_LABEL_KEYS,
  getCurrencyItems,
} from "./accounts.constants";
import { useAccount, useUpdateAccount } from "./accounts.hooks";
import { useTranslation } from "react-i18next";

const settingsSchema = z.object({
  name: accountNameSchema,
  currency: z.enum(CURRENCIES),
});

type AccountSettingsValues = z.infer<typeof settingsSchema>;

const toFormValues = ({
  name,
  currency,
}: AccountDetails): AccountSettingsValues => ({
  name,
  currency,
});

type AccountSettingsCardProps = {
  account: AccountDetails;
};

function AccountSettingsCard({ account }: AccountSettingsCardProps) {
  const { t } = useTranslation();
  const updateAccount = useUpdateAccount();
  // той самий запит, що й на сторінці: після ACCOUNT_CURRENCY_LOCKED перепитуємо рахунок,
  // щоб hasTransactions оновився і поле валюти заблокувалося
  const { refetch: refetchAccount } = useAccount(account.id);
  const form = useForm<AccountSettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: toFormValues(account),
  });
  const {
    register,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = form;
  const [saved, setSaved] = useState(false);

  const onSubmit = async (values: AccountSettingsValues) => {
    setSaved(false);

    try {
      // шлемо обидва поля: незмінену валюту бекенд приймає й для рахунку з транзакціями
      const updated = await updateAccount.mutateAsync({
        id: account.id,
        ...values,
      });
      form.reset(toFormValues(updated));
      setSaved(true);
    } catch (error) {
      const code = getApiErrorCode(error);

      if (code === "ACCOUNT_NAME_TAKEN") {
        form.setError(
          "name",
          { message: getErrorMessage(error) },
          { shouldFocus: true },
        );
        return;
      }

      // транзакції могли додати з іншої вкладки: повертаємо поточну валюту і блокуємо поле
      if (code === "ACCOUNT_CURRENCY_LOCKED") {
        form.resetField("currency", { defaultValue: account.currency });
        void refetchAccount();
      }

      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <Card>
      <Form form={form} onSubmit={onSubmit} className="gap-5">
        <h2 className="text-16 font-semibold text-ink">
          {t("accounts.settings.title")}
        </h2>

        <div className="grid items-start gap-4 md:grid-cols-2">
          <Field data-invalid={!!errors.name}>
            <Input
              label={t("accounts.settings.name")}
              autoComplete="off"
              placeholder={t("accounts.settings.namePlaceholder")}
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          {account.hasTransactions ? (
            // суми транзакцій уже в цій валюті, тож бекенд її не змінить
            <Field>
              <Input
                label={t("accounts.settings.currencyLocked")}
                value={t(CURRENCY_LABEL_KEYS[account.currency])}
                readOnly
                suffix={<Lock aria-hidden className="size-4" />}
                hint={t("accounts.settings.currencyLockedHint")}
                className="bg-canvas"
              />
            </Field>
          ) : (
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
              <FieldDescription className="text-12">
                {t("accounts.settings.currencyHint")}
              </FieldDescription>
            </Field>
          )}
        </div>

        <FieldError errors={[errors.root]} />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
          {saved && !isDirty && (
            <Text role="status" size="xs" color="teal">
              {t("accounts.settings.saved")}
            </Text>
          )}
          <Button
            type="submit"
            variant="active"
            disabled={!isDirty || isSubmitting}
            className="h-11 w-full sm:w-48"
          >
            {t("accounts.settings.submit")}
          </Button>
        </div>
      </Form>
    </Card>
  );
}

export { AccountSettingsCard };
export type { AccountSettingsCardProps };
