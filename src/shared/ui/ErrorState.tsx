import { RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/shared/api";
import { Button } from "./button";
import { Card } from "./Card";
import { Text } from "./text";

type ErrorStateProps = {
  // за замовчуванням — «Не вдалося завантажити дані»
  title?: ReactNode;
  // помилка запиту: текст під заголовком береться з перекладів за її кодом
  error?: unknown;
  // власний текст замість тексту помилки, напр. для «не знайдено»
  description?: ReactNode;
  // кнопка «Спробувати ще раз»; не передаємо, коли повтор не допоможе (напр. «не знайдено»)
  onRetry?: () => void;
  // повтор уже триває: кнопка неактивна, іконка крутиться
  retrying?: boolean;
  className?: string;
};

// запит не вдався: що сталося і кнопка повтору — замість порожнього місця
function ErrorState({
  title,
  error,
  description,
  onRetry,
  retrying = false,
  className,
}: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <Card
      role="alert"
      data-slot="error-state"
      className={cn("flex flex-col items-start gap-1", className)}
    >
      <Text size="sm" weight="semibold" color="ink">
        {title ?? t("common.loadFailed")}
      </Text>
      <Text size="xs" className="text-muted">
        {description ?? getErrorMessage(error)}
      </Text>
      {onRetry && (
        <Button
          className="mt-3 w-auto px-4"
          disabled={retrying}
          onClick={() => onRetry()}
        >
          <RotateCw
            aria-hidden
            className={cn("size-4", retrying && "animate-spin")}
          />
          {t("common.retry")}
        </Button>
      )}
    </Card>
  );
}

export { ErrorState };
export type { ErrorStateProps };
