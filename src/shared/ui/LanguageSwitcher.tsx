import { useTranslation } from "react-i18next";
import { LANGUAGES, type Language } from "@/shared/i18n";
import { SegmentedControl } from "./SegmentedControl";

// назви мов — кожна своєю мовою, щоб їх упізнав той, хто не розуміє поточної
const LANGUAGE_NAMES: Record<Language, string> = {
  uk: "Українська",
  en: "English",
};

const ITEMS = LANGUAGES.map((language) => ({
  value: language,
  label: LANGUAGE_NAMES[language],
}));

type LanguageSwitcherProps = {
  className?: string;
};

// вибір зберігає i18next у localStorage ("lang"), тож він переживає перезавантаження
function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation();
  const value = (i18n.resolvedLanguage ?? "en") as Language;

  return (
    <SegmentedControl
      items={ITEMS}
      value={value}
      onValueChange={(language) => void i18n.changeLanguage(language)}
      aria-label={t("language.label")}
      className={className}
    />
  );
}

export { LanguageSwitcher };
