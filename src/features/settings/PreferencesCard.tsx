import { useState } from "react";
import { useAccounts } from "@/features/accounts";
import type { User } from "@/features/auth";
import { getErrorMessage } from "@/shared/api";
import {
  Button,
  Card,
  Field,
  FieldDescription,
  FieldError,
  LanguageSwitcher,
  Select,
  Text,
  ThemeSwitcher,
} from "@/shared/ui";
import { useSetDefaultAccount } from "./settings.hooks";
import { useTranslation } from "react-i18next";

// Select працює з рядками, тож «не обрано» позначаємо окремим значенням замість null
const NO_ACCOUNT = "none";

type PreferencesCardProps = {
  user: User;
};

function PreferencesCard({ user }: PreferencesCardProps) {
  const { t } = useTranslation();
  // архівні теж: поточний рахунок за замовчуванням могли заархівувати вже після вибору
  const { data: allAccounts } = useAccounts({ includeArchived: true });
  const setDefaultAccount = useSetDefaultAccount();

  const current = user.defaultAccountId ?? NO_ACCOUNT;
  const [accountId, setAccountId] = useState(current);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // бекенд дозволяє лише власні неархівні рахунки
  const accounts = allAccounts?.filter(
    (account) =>
      account.isMine &&
      (!account.archived || account.id === user.defaultAccountId),
  );
  const items = [
    { value: NO_ACCOUNT, label: t("common.notSelected") },
    ...(accounts ?? []).map((account) => ({
      value: account.id,
      label: `${account.name} · ${account.currency}${account.archived ? t("common.archivedSuffix") : ""}`,
    })),
  ];
  const isDirty = accountId !== current;

  const onSave = async () => {
    setSaved(false);
    setError(null);

    try {
      await setDefaultAccount.mutateAsync({
        accountId: accountId === NO_ACCOUNT ? null : accountId,
      });
      setSaved(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <Card className="flex flex-col gap-5">
      <h2 className="text-16 font-semibold text-ink">
        {t("settings.preferences.title")}
      </h2>

      {/* мова застосовується одразу, без кнопки «Зберегти»: вона не на бекенді, а в цьому браузері */}
      <Field>
        <Text as="span" size="xs" className="text-muted">
          {t("language.label")}
        </Text>
        <LanguageSwitcher />
        <FieldDescription className="text-12">
          {t("language.hint")}
        </FieldDescription>
      </Field>

      {/* тема, як і мова, — налаштування цього браузера: застосовується одразу */}
      <Field>
        <Text as="span" size="xs" className="text-muted">
          {t("theme.label")}
        </Text>
        <ThemeSwitcher />
        <FieldDescription className="text-12">
          {t("theme.hint")}
        </FieldDescription>
      </Field>

      <Field data-invalid={!!error}>
        {/* до завантаження рахунків Select показав би id замість назви */}
        {accounts ? (
          <Select
            label={t("settings.preferences.defaultAccount")}
            items={items}
            value={accountId}
            onValueChange={(value) => {
              if (!value) return;
              setAccountId(value);
              setError(null);
            }}
            aria-invalid={!!error}
          />
        ) : (
          <Text size="sm" className="text-muted">
            {t("common.loadingEllipsis")}
          </Text>
        )}
        <FieldDescription className="text-12">
          {t("settings.preferences.defaultAccountHint")}
        </FieldDescription>
        <FieldError>{error}</FieldError>
      </Field>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
        {saved && !isDirty && (
          <Text role="status" size="xs" color="teal">
            {t("common.saved")}
          </Text>
        )}
        <Button
          variant="active"
          disabled={!isDirty || setDefaultAccount.isPending}
          onClick={onSave}
          className="h-11 w-full sm:w-48"
        >
          {t("transactions.form.save")}
        </Button>
      </div>
    </Card>
  );
}

export { PreferencesCard };
export type { PreferencesCardProps };
