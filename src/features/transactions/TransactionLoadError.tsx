import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/shared/api";
import { Card, Text } from "@/shared/ui";
import { isTransactionNotFound } from "./transactions.hooks";
import { useTranslation } from "react-i18next";

type TransactionLoadErrorProps = {
  error: Error;
  className?: string;
};

// транзакцію з посилання не вдалося завантажити: «не знайдено» чи інша помилка
function TransactionLoadError({ error, className }: TransactionLoadErrorProps) {
  const { t } = useTranslation();
  // 404 — і для видаленої транзакції, і для рахунку, до якого вже немає доступу: бекенд їх не розрізняє
  const notFound = isTransactionNotFound(error);

  return (
    <Card className={cn("flex flex-col gap-1", className)}>
      <Text size="sm" weight="semibold" color="ink">
        {notFound
          ? t("transactions.details.notFoundTitle")
          : t("transactions.details.loadFailed")}
      </Text>
      <Text size="xs" className="text-muted">
        {notFound
          ? t("transactions.details.notFoundDescription")
          : getErrorMessage(error)}
      </Text>
    </Card>
  );
}

export { TransactionLoadError };
export type { TransactionLoadErrorProps };
