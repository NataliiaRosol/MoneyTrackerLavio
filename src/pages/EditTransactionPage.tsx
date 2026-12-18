import type { ReactNode } from "react";
import { useWatch } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { useAccounts, type Account } from "@/features/accounts";
import { useMe } from "@/features/auth";
import {
  canModifyTransaction,
  getChanges,
  getWritableAccounts,
  isTransactionAuthor,
  toInput,
  TransactionAboutCard,
  TransactionFormFields,
  TransactionLoadError,
  useTransaction,
  useTransactionForm,
  useUpdateTransaction,
  type Transaction,
  type TransactionFormValues,
} from "@/features/transactions";
import { useGoBack } from "@/lib/useGoBack";
import { cn } from "@/lib/utils";
import { getErrorMessage, type ErrorMessageOverrides } from "@/shared/api";
import {
  Button,
  buttonVariants,
  Card,
  Form,
  Loader,
  PageHeader,
  Text,
} from "@/shared/ui";
import { useBreadcrumb } from "@/widgets/header";
import { useTranslation } from "react-i18next";

// при редагуванні транзакцію не додають, а переносять на інший рахунок
const UPDATE_ERROR_MESSAGES: ErrorMessageOverrides = {
  ACCOUNT_ARCHIVED: "transactions.errors.moveToArchived",
};

function EditTransactionPage() {
  // маршрут /transactions/:transactionId/edit, тож параметр є завжди
  const { transactionId } = useParams<"transactionId">();

  // інша транзакція — нова форма, без значень з попередньої
  return (
    <EditTransactionView key={transactionId} transactionId={transactionId!} />
  );
}

function EditTransactionView({ transactionId }: { transactionId: string }) {
  const { t } = useTranslation();
  const transactionQuery = useTransaction(transactionId);
  // архівні теж, бо транзакція може бути саме на такому рахунку
  const accountsQuery = useAccounts({ includeArchived: true });
  const { data: me } = useMe();
  useBreadcrumb(t("transactions.form.editTitle"));

  const transaction = transactionQuery.data;
  const allAccounts = accountsQuery.data;
  const error = transactionQuery.error ?? accountsQuery.error;

  if (error) {
    // перезапитуємо лише те, що впало
    const retry = () => {
      if (transactionQuery.error) transactionQuery.refetch();
      if (accountsQuery.error) accountsQuery.refetch();
    };

    return (
      <EditTransactionShell>
        <TransactionLoadError
          error={error}
          onRetry={retry}
          retrying={transactionQuery.isFetching || accountsQuery.isFetching}
          className="mx-(--page-gutter) mb-(--page-y)"
        />
      </EditTransactionShell>
    );
  }

  // форму монтуємо, коли є і транзакція, і рахунки: з них беруться значення за замовчуванням
  if (!transaction || !allAccounts) {
    return (
      <EditTransactionShell>
        <Loader />
      </EditTransactionShell>
    );
  }

  const account = allAccounts.find(({ id }) => id === transaction.accountId);
  const isAuthor = isTransactionAuthor(transaction, me?.id);

  // за прямим посиланням сюди може потрапити й той, кому бекенд змінити не дасть
  if (!account || !canModifyTransaction(account, isAuthor)) {
    return (
      <EditTransactionShell>
        <Card className="mx-(--page-gutter) mb-(--page-y) flex flex-col items-start gap-1">
          <Text size="sm" weight="semibold" color="ink">
            {t("transactions.edit.forbiddenTitle")}
          </Text>
          <Text size="xs" className="text-muted">
            {t("transactions.edit.forbiddenDescription")}
          </Text>
          <Link
            to={`/transactions/${transaction.id}`}
            className={cn(buttonVariants({ variant: "link" }), "mt-3")}
          >
            {t("transactions.edit.backToTransaction")}
          </Link>
        </Card>
      </EditTransactionShell>
    );
  }

  return (
    <EditTransactionForm
      transaction={transaction}
      originalAccount={account}
      accounts={getWritableAccounts(allAccounts, transaction)}
    />
  );
}

// заголовок без форми: поки вантажиться, або коли редагувати нічого
function EditTransactionShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();

  return (
    <div>
      <PageHeader title={t("transactions.form.editTitle")} />
      {children}
    </div>
  );
}

type EditTransactionFormProps = {
  transaction: Transaction;
  // рахунок, на якому транзакція зараз
  originalAccount: Account;
  // з getWritableAccounts: куди її можна перенести
  accounts: Account[];
};

function EditTransactionForm({
  transaction,
  originalAccount,
  accounts,
}: EditTransactionFormProps) {
  const { t } = useTranslation();
  // після збереження чи скасування — назад до транзакції
  const goBack = useGoBack(`/transactions/${transaction.id}`);
  const updateTransaction = useUpdateTransaction();
  const form = useTransactionForm({
    transaction,
    accounts,
    defaultAccountId: null,
  });
  const accountId = useWatch({ control: form.control, name: "accountId" });
  const account = accounts.find(({ id }) => id === accountId);

  const onSubmit = async (values: TransactionFormValues) => {
    const changes = getChanges(transaction, toInput(values));
    try {
      // порожній PATCH бекенд не приймає, та й запит тоді не потрібен
      if (Object.keys(changes).length > 0) {
        await updateTransaction.mutateAsync({ id: transaction.id, ...changes });
      }
      goBack();
    } catch (error) {
      form.setError("root", {
        message: getErrorMessage(error, UPDATE_ERROR_MESSAGES),
      });
    }
  };

  return (
    <div>
      <PageHeader
        title={t("transactions.form.editTitle")}
        subtitle={t("transactions.form.editDescription")}
      />

      <Form
        form={form}
        onSubmit={onSubmit}
        className="mx-(--page-gutter) mb-(--page-y) grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
      >
        <Card className="flex flex-col gap-5">
          <h2 className="text-16 font-semibold text-ink">
            {t("transactions.details.cardTitle")}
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
              disabled={updateTransaction.isPending}
            >
              {t("transactions.form.saveChanges")}
            </Button>
          </div>
        </Card>

        <TransactionAboutCard
          account={account}
          original={{ transaction, account: originalAccount }}
        />
      </Form>
    </div>
  );
}

export default EditTransactionPage;
