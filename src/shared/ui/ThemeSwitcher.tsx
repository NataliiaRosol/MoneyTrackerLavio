import { useTranslation } from "react-i18next";
import { THEMES, useThemeStore } from "@/shared/theme";
import { SegmentedControl } from "./SegmentedControl";

type ThemeSwitcherProps = {
  className?: string;
};

// вибір лежить у localStorage ("theme"), тож він переживає перезавантаження
function ThemeSwitcher({ className }: ThemeSwitcherProps) {
  const { t } = useTranslation();
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  const items = THEMES.map((value) => ({
    value,
    label: t(`theme.options.${value}`),
  }));

  return (
    <SegmentedControl
      items={items}
      value={theme}
      onValueChange={setTheme}
      aria-label={t("theme.label")}
      className={className}
    />
  );
}

export { ThemeSwitcher };
