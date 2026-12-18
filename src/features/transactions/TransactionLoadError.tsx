import { ErrorState } from "@/shared/ui";
import { isTransactionNotFound } from "./transactions.hooks";
import { useTranslation } from "react-i18next";

type TransactionLoadErrorProps = {
  error: Error;
  onRetry: () => void;
  retrying: boolean;
  className?: string;
};

// транзакцію з посилання не вдалося завантажити: «не знайдено» чи інша помилка
function TransactionLoadError({
  error,
  onRetry,
  retrying,
  className,
}: TransactionLoadErrorProps) {
  const { t } = useTranslation();

  // 404 — і для видаленої транзакції, і для рахунку, до якого вже немає доступу: бекенд їх не розрізняє.
  // повтор тут не допоможе
  if (isTransactionNotFound(error)) {
    return (
      <ErrorState
        className={className}
        title={t("transactions.details.notFoundTitle")}
        description={t("transactions.details.notFoundDescription")}
      />
    );
  }

  return (
    <ErrorState
      className={className}
      title={t("transactions.details.loadFailed")}
      error={error}
      onRetry={onRetry}
      retrying={retrying}
    />
  );
}

export { TransactionLoadError };
export type { TransactionLoadErrorProps };
