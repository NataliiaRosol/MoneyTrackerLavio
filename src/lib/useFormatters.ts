import { useTranslation } from "react-i18next";
import { getFormatters, type Formatters } from "./format";

// форматери сум і дат за мовою інтерфейсу. useTranslation перерендерює компонент
// при зміні мови, а нові форматери стають залежністю для React Compiler —
// тож суми й дати переформатовуються разом із рештою тексту
function useFormatters(): Formatters {
  const { i18n } = useTranslation();
  return getFormatters(i18n.resolvedLanguage);
}

export { useFormatters };
