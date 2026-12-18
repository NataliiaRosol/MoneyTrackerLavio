import { ChevronRight } from "lucide-react";
import { CategoryIcon } from "@/features/categories";
import type { Transaction } from "@/features/transactions";
import { useFormatters } from "@/lib/useFormatters";
import { cn } from "@/lib/utils";

type TransactionsMobileListProps = {
  transactions: Transaction[];
  onSelect?: (transaction: Transaction) => void;
  className?: string;
};

// на вузьких екранах таблиця не вміщається: кожна транзакція — рядок-кнопка з двома рядками тексту
function TransactionsMobileList({
  transactions,
  onSelect,
  className,
}: TransactionsMobileListProps) {
  return (
    <ul className={cn("flex flex-col", className)}>
      {transactions.map((transaction) => (
        <TransactionItem
          key={transaction.id}
          transaction={transaction}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}

type TransactionItemProps = {
  transaction: Transaction;
  onSelect?: (transaction: Transaction) => void;
};

function TransactionItem({ transaction, onSelect }: TransactionItemProps) {
  // хук саме в рядку: список при зміні мови рядків не перерендерює
  const { formatDate, formatMoney } = useFormatters();
  const { account, category, description } = transaction;
  const isIncome = category.type === "INCOME";

  // «Основна · 14.10.2026» або опис, якщо він є
  const secondary = [description || account.name, formatDate(transaction.date)]
    .filter(Boolean)
    .join(" · ");

  const content = (
    <>
      <CategoryIcon
        icon={category.icon}
        color={category.color}
        className="size-9"
      />

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-14 font-medium text-ink">
          {category.name}
        </span>
        <span className="truncate text-12 text-muted tabular-nums">
          {secondary}
        </span>
      </span>

      <span
        className={cn(
          "shrink-0 text-14 font-semibold whitespace-nowrap tabular-nums",
          isIncome ? "text-teal" : "text-ink",
        )}
      >
        {/* сума з бекенду завжди додатна, знак беремо з типу категорії */}
        {isIncome ? "+" : "−"}
        {formatMoney(transaction.amount, account.currency)}
      </span>

      {onSelect && (
        <ChevronRight aria-hidden className="size-4 shrink-0 text-gray" />
      )}
    </>
  );

  const itemClassName =
    "flex w-full items-center gap-3 px-(--card-padding) py-3 text-left";

  return (
    <li className="border-b border-surface last:border-0">
      {onSelect ? (
        <button
          type="button"
          onClick={() => onSelect(transaction)}
          className={cn(
            itemClassName,
            "cursor-pointer transition-colors outline-none hover:bg-surface/40 focus-visible:bg-surface/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
          )}
        >
          {content}
        </button>
      ) : (
        <div className={itemClassName}>{content}</div>
      )}
    </li>
  );
}

export { TransactionsMobileList };
export type { TransactionsMobileListProps };
