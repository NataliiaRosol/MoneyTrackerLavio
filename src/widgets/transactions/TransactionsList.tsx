import { Receipt, SearchX } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  TRANSACTION_SORT_LABEL_KEYS,
  TRANSACTION_SORTS,
  useTransactions,
  type ListTransactionsParams,
  type TransactionSort,
} from "@/features/transactions";
import { useTranslation } from "react-i18next";
import { Button, ErrorState, Loader, Select } from "@/shared/ui";
import { TransactionsEmptyState } from "./TransactionsEmptyState";
import { TransactionsTableCard } from "./TransactionsTableCard";
import type { ParseKeys } from "i18next";

const PAGE_SIZE = 20;

const getSortItems = (t: (key: ParseKeys) => string) =>
  TRANSACTION_SORTS.map((value) => ({
    value,
    label: t(TRANSACTION_SORT_LABEL_KEYS[value]),
  }));

type TransactionsListProps = {
  // фільтри без сортування й пагінації: ними список керує сам
  filters: ListTransactionsParams;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  // підказка, коли транзакцій немає зовсім (без фільтрів)
  emptyDescription?: ReactNode;
};

function TransactionsList({
  filters,
  hasActiveFilters,
  onResetFilters,
  emptyDescription,
}: TransactionsListProps) {
  const { t } = useTranslation();
  const [sort, setSort] = useState<TransactionSort>("date_desc");
  const [page, setPage] = useState(1);

  // інші фільтри — інший набір сторінок, тож повертаємося на першу
  const filtersKey = JSON.stringify(filters);
  const [prevFiltersKey, setPrevFiltersKey] = useState(filtersKey);
  if (filtersKey !== prevFiltersKey) {
    setPrevFiltersKey(filtersKey);
    setPage(1);
  }

  const { data, isPending, isPlaceholderData, error, refetch, isFetching } =
    useTransactions({
      ...filters,
      sort,
      page,
      limit: PAGE_SIZE,
    });

  const changeSort = (next: TransactionSort) => {
    setSort(next);
    setPage(1);
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <h2 className="text-16 font-semibold text-ink tabular-nums">
          {data
            ? t("transactions.count", { count: data.meta.total })
            : t("transactions.list.title")}
        </h2>

        <Select
          label={t("transactions.list.sort")}
          items={getSortItems(t)}
          value={sort}
          onValueChange={(next) => next && changeSort(next)}
          className="w-full sm:w-60"
        />
      </div>

      {/* лише перше завантаження: при зміні фільтрів і сторінок keepPreviousData тримає попередні дані */}
      {isPending && <Loader />}

      {/* помилка — лише коли даних немає: невдалий фоновий перезапит лишає попередню сторінку */}
      {!data && error && (
        <ErrorState
          title={t("transactions.list.loadFailed")}
          error={error}
          onRetry={refetch}
          retrying={isFetching}
        />
      )}

      {data &&
        (data.meta.total > 0 ? (
          <TransactionsTableCard
            data={data}
            page={page}
            onPageChange={setPage}
            isPlaceholderData={isPlaceholderData}
          />
        ) : hasActiveFilters ? (
          <TransactionsEmptyState
            icon={SearchX}
            title={t("common.nothingFound")}
            description={t("transactions.list.nothingFoundDescription")}
            action={
              <Button
                variant="link"
                className="text-12"
                onClick={onResetFilters}
              >
                {t("common.resetFilters")}
              </Button>
            }
          />
        ) : (
          <TransactionsEmptyState
            icon={Receipt}
            title={t("transactions.list.emptyTitle")}
            description={
              emptyDescription ?? t("transactions.list.emptyDescription")
            }
          />
        ))}
    </section>
  );
}

export { TransactionsList };
export type { TransactionsListProps };
