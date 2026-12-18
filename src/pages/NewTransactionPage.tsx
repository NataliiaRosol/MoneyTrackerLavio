import { useWatch } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import {
  ACCOUNT_ROLE_LABEL_KEYS,
  getOwnerName,
  useAccounts,
  type Account,
} from "@/features/accounts";
import { useMe } from "@/features/auth";
import type { CategoryType } from "@/features/categories";
import {
  getWritableAccounts,
  toInput,
  TransactionAboutCard,
  TransactionFormFields,
  useCreateTransaction,
  useTransactionForm,
  type TransactionFormValues,
} from "@/features/transactions";
import { useGoBack } from "@/lib/useGoBack";
import { getErrorMessage } from "@/shared/api";
import {
  Button,
  Card,
  ErrorState,
  Form,
  Loader,
  PageHeader,
} from "@/shared/ui";
import { useBreadcrumb } from "@/widgets/header";
import type { ParseKeys, TFunction } from "i18next";
import { useTranslation } from "react-i18next";

const OWN_SUBTITLE_KEYS: Record<CategoryType, ParseKeys> = {
  EXPENSE: "transactions.new.subtitleOwn.EXPENSE",
  INCOME: "transactions.new.subtitleOwn.INCOME",
};

const OWN_SHARED_SUBTITLE_KEYS: Record<CategoryType, ParseKeys> = {
  EXPENSE: "transactions.new.subtitleOwnShared.EXPENSE",
  INCOME: "transactions.new.subtitleOwnShared.INCOME",
};

const SHARED_SUBTITLE_KEYS: Record<CategoryType, ParseKeys> = {
  EXPENSE: "transactions.new.subtitleShared.EXPENSE",
  INCOME: "transactions.new.subtitleShared.INCOME",
};

// «Витрата зі спільного рахунку, власник — Оля. Ваша роль — Редактор.»
function getSubtitle(
  t: TFunction,
  type: CategoryType,
  account: Account | undefined,
): string {
  if (!account) return t("transactions.new.subtitle");

  const role = t(ACCOUNT_ROLE_LABEL_KEYS[account.role]);
  if (!account.isMine) {
    return t(SHARED_SUBTITLE_KEYS[type], {
      owner: getOwnerName(account),
      role,
    });
  }
  if (account.isShared) return t(OWN_SHARED_SUBTITLE_KEYS[type], { role });
  return t(OWN_SUBTITLE_KEYS[type]);
}

function NewTransactionPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  // архівні теж: той самий кеш, що в деталях транзакції; відфільтрує getWritableAccounts
  const {
    data: allAccounts,
    error,
    refetch,
    isFetching,
  } = useAccounts({ includeArchived: true });
  const { data: me } = useMe();
  useBreadcrumb(t("transactions.new.title"));

  if (!allAccounts) {
    return (
      <div>
        <PageHeader title={t("transactions.new.title")} />
        {error ? (
          <ErrorState
            className="mx-(--page-gutter) mb-(--page-y)"
            title={t("accounts.loadFailed")}
            error={error}
            onRetry={refetch}
            retrying={isFetching}
          />
        ) : (
          <Loader />
        )}
      </div>
    );
  }

  return (
    <NewTransactionForm
      accounts={getWritableAccounts(allAccounts, null)}
      // ?accountId= — зі сторінки рахунку, інакше рахунок за замовчуванням з налаштувань
      defaultAccountId={
        searchParams.get("accountId") ?? me?.defaultAccountId ?? null
      }
    />
  );
}

type NewTransactionFormProps = {
  accounts: Account[];
  defaultAccountId: string | null;
};

// форма монтується, коли рахунки вже є: від них залежить рахунок за замовчуванням
function NewTransactionForm({
  accounts,
  defaultAccountId,
}: NewTransactionFormProps) {
  const { t } = useTranslation();
  // після збереження чи скасування — туди, звідки прийшли (рахунок, огляд…)
  const goBack = useGoBack("/transactions");
  const createTransaction = useCreateTransaction();
  const form = useTransactionForm({
    transaction: null,
    accounts,
    defaultAccountId,
  });
  const [type, accountId] = useWatch({
    control: form.control,
    name: ["type", "accountId"],
  });
  const account = accounts.find(({ id }) => id === accountId);

  const onSubmit = async (values: TransactionFormValues) => {
    const input = toInput(values);
    try {
      await createTransaction.mutateAsync({
        ...input,
        description: input.description || undefined,
      });
      goBack();
    } catch (error) {
      form.setError("root", { message: getErrorMessage(error) });
    }
  };

  return (
    <div>
      <PageHeader
        title={t("transactions.new.title")}
        subtitle={getSubtitle(t, type, account)}
      />

      <Form
        form={form}
        onSubmit={onSubmit}
        className="mx-(--page-gutter) mb-(--page-y) grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
      >
        <Card className="flex flex-col gap-5">
          <h2 className="text-16 font-semibold text-ink">
            {t("transactions.new.dataTitle")}
          </h2>

          <TransactionFormFields accounts={accounts} />

          <div className="grid grid-cols-2 gap-3 sm:flex sm:justify-end">
            <Button
              type="button"
              className="h-11 w-full sm:w-40"
              onClick={goBack}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              variant="active"
              className="h-11 w-full sm:w-48"
              disabled={accounts.length === 0 || createTransaction.isPending}
            >
              {t("transactions.form.save")}
            </Button>
          </div>
        </Card>

        <TransactionAboutCard account={account} />
      </Form>
    </div>
  );
}

export default NewTransactionPage;
