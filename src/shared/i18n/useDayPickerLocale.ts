import { useTranslation } from "react-i18next";
import { enGB, uk } from "react-day-picker/locale";

// назви місяців і днів та перший день тижня в календарях — за мовою інтерфейсу
// (en-GB, як і в lib/format: тиждень з понеділка, дата день/місяць)
export function useDayPickerLocale() {
  const { i18n } = useTranslation();
  return i18n.resolvedLanguage === "uk" ? uk : enGB;
}
