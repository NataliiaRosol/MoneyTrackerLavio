import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { TransactionsPage } from "@/features/transactions";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { Card, Pagination, Text } from "@/shared/ui";
import { TransactionsMobileList } from "./TransactionsMobileList";
import { TransactionsTable } from "./TransactionsTable";

type TransactionsTableCardProps = {
  data: TransactionsPage;
  page: number;
  onPageChange: (page: number) => void;
  // true — у data ще попередня сторінка, поки вантажиться нова
  isPlaceholderData?: boolean;
};

function TransactionsTableCard({
  data,
  page,
  onPageChange,
  isPlaceholderData = false,
}: TransactionsTableCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const openTransaction = ({ id }: { id: string }) =>
    navigate(`/transactions/${id}`);

  // після видалення чи редагування остання сторінка може спорожніти — переходимо на нову останню
  const { totalPages } = data.meta;
  useEffect(() => {
    if (!isPlaceholderData && totalPages > 0 && page > totalPages)
      onPageChange(totalPages);
  }, [isPlaceholderData, page, totalPages, onPageChange]);

  return (
    <Card className="overflow-hidden p-0">
      {/* поки вантажиться інша сторінка, показуємо попередню приглушеною */}
      <div
        aria-busy={isPlaceholderData}
        className={cn(
          "overflow-x-auto transition-opacity",
          isPlaceholderData && "opacity-60",
        )}
      >
        {/* таблиця — від md, на телефоні замість неї список */}
        <TransactionsTable
          transactions={data.items}
          onSelect={openTransaction}
          className="hidden md:table"
        />
        <TransactionsMobileList
          transactions={data.items}
          onSelect={openTransaction}
          className="md:hidden"
        />
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-surface px-(--card-padding) py-3">
        <Text size="xs" className="text-muted">
          {t("transactions.shownOf", {
            shown: data.items.length,
            count: data.meta.total,
          })}
        </Text>
        <Pagination
          page={page}
          totalPages={data.meta.totalPages}
          onPageChange={onPageChange}
        />
      </div>
    </Card>
  );
}

export { TransactionsTableCard };
export type { TransactionsTableCardProps };
