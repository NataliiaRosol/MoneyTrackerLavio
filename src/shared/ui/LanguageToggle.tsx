import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import type { Language } from "@/shared/i18n";

// коротка підпис для кнопки; для української звичніше UA, ніж код мови uk
const SHORT_LABELS: Record<Language, string> = {
  en: "EN",
  uk: "UA",
};

const FULL_NAMES: Record<Language, string> = {
  en: "English",
  uk: "Українська",
};

const ORDER: Language[] = ["uk", "en"];

type LanguageToggleProps = {
  className?: string;
};

// Одна кнопка без випадаючого списку: клік перемикає на іншу мову.
// i18next сам записує вибір у localStorage ("lang").
function LanguageToggle({ className }: LanguageToggleProps) {
  const { t, i18n } = useTranslation();
  const current: Language = i18n.resolvedLanguage === "uk" ? "uk" : "en";
  const next: Language = current === "uk" ? "en" : "uk";

  return (
    <button
      type="button"
      onClick={() => void i18n.changeLanguage(next)}
      aria-label={t("language.switchTo", { language: FULL_NAMES[next] })}
      title={t("language.switchTo", { language: FULL_NAMES[next] })}
      className={cn(
        "flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-13 outline-none transition-colors hover:bg-surface focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
    >
      {ORDER.map((language, index) => (
        <span key={language} className="flex items-center gap-1.5">
          {index > 0 && (
            <span aria-hidden className="text-muted/50">
              /
            </span>
          )}
          <span
            className={
              language === current ? "font-semibold text-ink" : "text-muted"
            }
          >
            {SHORT_LABELS[language]}
          </span>
        </span>
      ))}
    </button>
  );
}

export { LanguageToggle };
