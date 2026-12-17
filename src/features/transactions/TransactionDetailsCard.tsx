import type { ReactNode } from "react";
import { AccountIcon, type Account } from "@/features/accounts";
import { CATEGORY_TYPE_LABEL_KEYS, CategoryIcon } from "@/features/categories";
import { useFormatters } from "@/lib/useFormatters";
import { cn } from "@/lib/utils";
import { Badge, Card, InitialAvatar } from "@/shared/ui";
import type { Transaction } from "./transactions.api";
import { useTranslation } from "react-i18next";

type TransactionDetailsCardProps = {
  transaction: Transaction;
  // повний рахунок зі списку: тип для іконки, учасники для імені автора; undefined, поки список вантажиться
  account: Account | undefined;
  className?: string;
};

function TransactionDetailsCard({
  transaction,
  account: fullAccount,
  className,
}: TransactionDetailsCardProps) {
  const { t } = useTranslation();
  const { formatDate, formatMoney } = useFormatters();
  const { account, category, description } = transaction;
  const isIncome = category.type === "INCOME";

  return (
    <Card className={cn("flex flex-col gap-4", className)}>
      <h2 className="text-16 font-semibold text-ink">
        {t("transactions.details.cardTitle")}
      </h2>

      <dl className="flex flex-col">
        <DetailsRow label={t("transactions.details.amount")}>
          <span
            className={cn(
              "font-semibold tabular-nums",
              isIncome ? "text-teal" : "text-ink",
            )}
          >
            {/* сума з бекенду завжди додатна, знак беремо з типу категорії */}
            {isIncome ? "+" : "−"}
            {formatMoney(transaction.amount, account.currency)}
          </span>
        </DetailsRow>

        <DetailsRow label={t("transactions.details.type")}>
          <Badge variant={isIncome ? "success" : "danger"}>
            {t(CATEGORY_TYPE_LABEL_KEYS[category.type])}
          </Badge>
        </DetailsRow>

        <DetailsRow label={t("transactions.details.category")}>
          <div className="flex min-w-0 items-center gap-3">
            <CategoryIcon
              icon={category.icon}
              color={category.color}
              className="size-8"
            />
            <span className="truncate font-medium" title={category.name}>
              {category.name}
            </span>
          </div>
        </DetailsRow>

        <DetailsRow label={t("transactions.details.account")}>
          <div className="flex min-w-0 items-center gap-3">
            <AccountIcon
              type={fullAccount?.type ?? "OTHER"}
              icon={account.icon}
              color={account.color}
              className="size-8"
            />
            <span className="truncate font-medium" title={account.name}>
              {account.name}
            </span>
            <Badge>{account.currency}</Badge>
            {fullAccount?.archived && <Badge>{t("common.archived")}</Badge>}
          </div>
        </DetailsRow>

        <DetailsRow label={t("transactions.details.date")}>
          <span className="tabular-nums">{formatDate(transaction.date)}</span>
        </DetailsRow>

        <DetailsRow
          label={t("transactions.details.description")}
          className="items-start"
        >
          {description ? (
            <p className="break-words whitespace-pre-line">{description}</p>
          ) : (
            <span className="text-gray">
              {t("transactions.details.noDescription")}
            </span>
          )}
        </DetailsRow>

        <DetailsRow label={t("transactions.details.addedBy")}>
          <TransactionAuthor transaction={transaction} account={fullAccount} />
        </DetailsRow>
      </dl>
    </Card>
  );
}

type TransactionAuthorProps = {
  transaction: Transaction;
  account: Account | undefined;
};

// «[О] Оля, 14.10.2026»
function TransactionAuthor({ transaction, account }: TransactionAuthorProps) {
  const { t } = useTranslation();
  const { formatShortDate } = useFormatters();

  // у transaction.author немає email, тож без імені шукаємо автора серед учасників рахунку;
  // якщо його там немає, він вийшов з рахунку, а author null — видалив акаунт
  const name =
    transaction.author?.name ||
    (account &&
      [account.owner, ...account.members].find(
        ({ id }) => id === transaction.authorId,
      )?.email);
  // createdAt — справжній момент, а не дата без часу, тож день беремо локальний
  const createdAt = formatShortDate(new Date(transaction.createdAt));

  if (!name) {
    return (
      <span className="text-muted">
        {/* поки рахунки вантажаться, ще не ясно, чи автор досі в рахунку */}
        {account ? t("transactions.details.formerMember") : "…"}, {createdAt}
      </span>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      <InitialAvatar name={name} className="size-6 text-12" />
      <span className="truncate" title={name}>
        {name}, <span className="tabular-nums">{createdAt}</span>
      </span>
    </div>
  );
}

type DetailsRowProps = {
  label: ReactNode;
  children: ReactNode;
  className?: string;
};

function DetailsRow({ label, children, className }: DetailsRowProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3 border-t sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4 border-surface py-3.5 last:pb-0",
        className,
      )}
    >
      <dt className="text-13 text-muted">{label}</dt>
      <dd className="text-14 text-ink">{children}</dd>
    </div>
  );
}

export { TransactionDetailsCard };
export type { TransactionDetailsCardProps };
