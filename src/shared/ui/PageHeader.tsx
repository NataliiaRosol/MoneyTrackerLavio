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
        "mx-10 mt-10 mb-7.5 flex items-center justify-between gap-6",
        className,
      )}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-30 font-semibold text-ink">{title}</h1>
        {/* div, а не p: підзаголовок буває кількома рядками, напр. опис і дата транзакції */}
        {subtitle && <div className="text-12 text-muted">{subtitle}</div>}
      </div>

      {(actions || actionText) && (
        <div className="flex shrink-0 items-center gap-3">
          {actions}
          {actionText && (
            <Button
              variant="active"
              disabled={actionDisabled}
              onClick={onAction}
              className="h-11 w-48"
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
