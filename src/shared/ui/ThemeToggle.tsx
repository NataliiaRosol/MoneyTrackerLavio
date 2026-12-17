import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useResolvedTheme, useThemeStore } from "@/shared/theme";

type ThemeToggleProps = {
  className?: string;
};

// Одна кнопка: клік перемикає на протилежну до поточної теми.
// Режим «як у системі» обирається в налаштуваннях (ThemeSwitcher).
function ThemeToggle({ className }: ThemeToggleProps) {
  const { t } = useTranslation();
  const resolved = useResolvedTheme();
  const setTheme = useThemeStore((state) => state.setTheme);
  const next = resolved === "dark" ? "light" : "dark";
  const label = t(
    next === "dark" ? "theme.switchToDark" : "theme.switchToLight",
  );
  const Icon = resolved === "dark" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted outline-none transition-colors hover:bg-surface hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      <Icon className="size-4.5" aria-hidden />
    </button>
  );
}

export { ThemeToggle };
