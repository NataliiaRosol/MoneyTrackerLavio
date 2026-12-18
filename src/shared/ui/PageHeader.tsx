import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

type PageHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  // другорядні кнопки ліворуч від основної, напр. «Покинути рахунок»
  actions?: ReactNode;
  // кнопка показується лише коли передано actionText
  actionText?: ReactNode;
  onAction?: () => void;
  actionDisabled?: boolean;
  className?: string;
};

function PageHeader({
  title,
  subtitle,
  actions,
  actionText,
  onAction,
  actionDisabled,
  className,
}: PageHeaderProps) {
  return (
    <div
      data-slot="page-header"
      className={cn(
        // на телефоні кнопки йдуть під заголовком і ділять ширину порівну
        "mx-(--page-gutter) mt-(--page-y) mb-5 flex flex-col gap-4 sm:mb-7.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-22 font-semibold break-words text-ink sm:text-30">
          {title}
        </h1>
        {/* div, а не p: підзаголовок буває кількома рядками, напр. опис і дата транзакції */}
        {subtitle && <div className="text-12 text-muted">{subtitle}</div>}
      </div>

      {(actions || actionText) && (
        <div className="grid auto-cols-fr grid-flow-col gap-3 sm:flex sm:shrink-0 sm:items-center">
          {actions}
          {actionText && (
            <Button
              variant="active"
              disabled={actionDisabled}
              onClick={onAction}
              className="h-11 w-full sm:w-48"
            >
              {actionText}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export { PageHeader };
export type { PageHeaderProps };
