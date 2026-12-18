import { MessagesSquare, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAccounts } from "@/features/accounts";
import { useMe } from "@/features/auth";
import {
  canModifyTransaction,
  DeleteTransactionModal,
  isTransactionAuthor,
  TransactionDetailsCard,
  TransactionLoadError,
  TransactionRoleNote,
  useTransaction,
  type Transaction,
} from "@/features/transactions";
import { useFormatters } from "@/lib/useFormatters";
import { useGoBack } from "@/lib/useGoBack";
import { cn } from "@/lib/utils";
import { Button, Card, Loader, PageHeader } from "@/shared/ui";
import { useBreadcrumb } from "@/widgets/header";
import { useTranslation } from "react-i18next";

function TransactionDetailsPage() {
  // маршрут /transactions/:transactionId, тож параметр є завжди
  const { transactionId } = useParams<"transactionId">();

  // інша транзакція — нова сторінка: відкриті модалки не переносяться з попередньої
  return (
    <TransactionDetailsView
      key={transactionId}
      transactionId={transactionId!}
    />
  );
}

function TransactionDetailsView({ transactionId }: { transactionId: string }) {
  const { t } = useTranslation();
  const {
    data: transaction,
    isPending,
    error,
    refetch,
    isFetching,
  } = useTransaction(transactionId);
  useBreadcrumb(t("transactions.details.title"));

  if (isPending) return <Loader className="mt-(--page-y)" />;
  if (error)
    return (
      <TransactionLoadError
        error={error}
        onRetry={refetch}
        retrying={isFetching}
        className="m-(--page-gutter)"
      />
    );
  return <TransactionView transaction={transaction} />;
}

function TransactionView({ transaction }: { transaction: Transaction }) {
  const { t } = useTranslation();
  const { formatDate, formatMoney } = useFormatters();
  const navigate = useNavigate();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const goBack = useGoBack("/transactions");
  const { data: me } = useMe();

  // у транзакції немає ні ролі юзера, ні учасників рахунку — беремо їх зі списку рахунків
  const { data: accounts } = useAccounts({ includeArchived: true });
  const account = accounts?.find(({ id }) => id === transaction.accountId);

  const isAuthor = isTransactionAuthor(transaction, me?.id);
  const canModify = canModifyTransaction(account, isAuthor);

  const { description } = transaction;
  const isIncome = transaction.category.type === "INCOME";

  return (
    <div>
      <PageHeader
        title={
          <span className={cn("tabular-nums", isIncome && "text-teal")}>
            {/* сума з бекенду завжди додатна, знак беремо з типу категорії */}
            {isIncome ? "+" : "−"}
            {formatMoney(transaction.amount, transaction.account.currency)}
          </span>
        }
        subtitle={
          <div className="flex flex-col gap-1">
            {description && (
              <p className="text-14 break-words text-ink">{description}</p>
            )}
            {/* «Основна UAH · 14.10.2026» */}
            <p>
              {transaction.account.name} {transaction.account.currency} ·{" "}
              <span className="tabular-nums">
                {formatDate(transaction.date)}
              </span>
            </p>
          </div>
        }
        actions={
          <Button
            variant="cancel"
            className="h-11 w-full sm:w-48"
            disabled={!canModify}
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 aria-hidden className="size-4" />
            {t("common.delete")}
          </Button>
        }
        actionText={
          <>
            <Pencil aria-hidden className="size-4" />
            {t("common.edit")}
          </>
        }
        onAction={() => navigate(`/transactions/${transaction.id}/edit`)}
        actionDisabled={!canModify}
      />

      {account && (
        <TransactionRoleNote
          account={account}
          isAuthor={isAuthor}
          className="mx-(--page-gutter) mb-5"
        />
      )}

      <div className="mx-(--page-gutter) mb-(--page-y) grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <TransactionDetailsCard transaction={transaction} account={account} />
        <CommentsPlaceholder />
      </div>

      <DeleteTransactionModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        transaction={transaction}
        // сторінки видаленої транзакції вже немає — повертаємось до списку, з якого прийшли
        onSuccess={goBack}
      />
    </div>
  );
}

// коментарів на бекенді ще немає; коли з'являться, тут буде їхній список і форма
function CommentsPlaceholder() {
  const { t } = useTranslation();

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-16 font-semibold text-ink">
        {t("transactions.comments.title")}
      </h2>
      <div className="flex flex-col items-center gap-3 border-t border-surface pt-8 pb-4 text-center">
        <MessagesSquare aria-hidden className="size-8 text-gray" />
        <p className="text-13 text-muted">{t("transactions.comments.soon")}</p>
      </div>
    </Card>
  );
}

export default TransactionDetailsPage;
