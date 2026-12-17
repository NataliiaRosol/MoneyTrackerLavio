import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/shared/ui";
import {
  EMPTY_TRANSACTION_FILTERS,
  hasActiveFilters,
  TransactionFilters,
  TransactionsList,
  useTransactionFilterParams,
  type TransactionFiltersValue,
} from "@/widgets/transactions";
import { useTranslation } from "react-i18next";

function TransactionsPage() {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<TransactionFiltersValue>(
    EMPTY_TRANSACTION_FILTERS,
  );
  const params = useTransactionFilterParams(filters);
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title={t("transactions.page.title")}
        subtitle={t("transactions.page.subtitle")}
        actionText={t("accounts.details.addTransaction")}
        onAction={() => navigate("/transactions/new")}
      />

      <div className="mx-(--page-gutter) mb-(--page-y) flex flex-col gap-7.5">
        <TransactionFilters value={filters} onChange={setFilters} />

        <TransactionsList
          filters={params}
          hasActiveFilters={hasActiveFilters(filters)}
          onResetFilters={() => setFilters(EMPTY_TRANSACTION_FILTERS)}
        />
      </div>
    </div>
  );
}

export default TransactionsPage;
