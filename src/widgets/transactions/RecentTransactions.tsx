import { Receipt } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTransactions } from "@/features/transactions";
import { cn } from "@/lib/utils";
import { buttonVariants, ErrorState, Loader } from "@/shared/ui";
import { TransactionsEmptyState } from "./TransactionsEmptyState";
import { TransactionsTableCard } from "./TransactionsTableCard";
import { useTranslation } from "react-i18next";

const PAGE_SIZE = 10;

function RecentTransactions() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { data, isPending, isPlaceholderData, error, refetch, isFetching } =
    useTransactions({
      page,
      limit: PAGE_SIZE,
    });

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-16 font-semibold text-ink">
          {t("transactions.recent.title")}
        </h2>
        <Link
          to="/transactions"
          className={cn(
            buttonVariants({ variant: "link", className: "text-12" }),
          )}
        >
          {t("transactions.recent.all")}
        </Link>
      </div>

      {/* лише перше завантаження: при зміні сторінки keepPreviousData тримає попередню */}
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
        (data.meta.total === 0 ? (
          <TransactionsEmptyState
            icon={Receipt}
            title={t("transactions.list.emptyTitle")}
            description={t("transactions.recent.emptyDescription")}
          />
        ) : (
          <TransactionsTableCard
            data={data}
            page={page}
            onPageChange={setPage}
            isPlaceholderData={isPlaceholderData}
          />
        ))}
    </section>
  );
}

export { RecentTransactions };
