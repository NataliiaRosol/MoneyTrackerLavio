import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/shared/config";
import { useTranslation } from "react-i18next";

type NavListProps = {
  // напр. закрити мобільне меню після переходу
  onNavigate?: () => void;
  className?: string;
};

// пункти навігації: спільні для бокової панелі й мобільного меню
function NavList({ onNavigate, className }: NavListProps) {
  const { t } = useTranslation();

  return (
    <ul className={cn("flex flex-col gap-4", className)}>
      {NAV_ITEMS.map(({ to, labelKey }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={to === "/"}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "inline-flex items-center gap-2 text-14 text-muted transition-colors hover:text-primary",
                isActive && "text-primary",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-full bg-primary"
                  />
                )}
                {t(labelKey)}
              </>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export { NavList };
export type { NavListProps };
