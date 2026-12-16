import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import en from "./locales/en.json";
import uk from "./locales/uk.json";

export const LANGUAGES = ["en", "uk"] as const;
export type Language = (typeof LANGUAGES)[number];

// ключ, під яким LanguageDetector зберігає мову (detection.lookupLocalStorage)
const LANGUAGE_STORAGE_KEY = "lang";

function isLanguage(value: unknown): value is Language {
  return LANGUAGES.includes(value as Language);
}

// Читається при кожному виклику, а не один раз при старті: після перемикання мови
// наступні запити одразу йдуть з новою. Якщо в localStorage щось невалідне або він
// недоступний — беремо поточну мову i18next.
export function getStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // localStorage може бути заблокований (приватний режим, налаштування браузера)
  }
  const current = i18n.resolvedLanguage;
  return isLanguage(current) ? current : "en";
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, uk: { translation: uk } },
    supportedLngs: LANGUAGES,
    fallbackLng: "en",
    // "uk-UA" з браузера → "uk"
    load: "languageOnly",
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      // російськомовним показуємо українську; решта мов, крім uk, через fallbackLng дає en.
      // Вибір у перемикачі (localStorage) має пріоритет над мовою браузера
      convertDetectedLanguage: (lng) => (/^ru\b/i.test(lng) ? "uk" : lng),
    },
    // React сам екранує значення
    interpolation: { escapeValue: false },
    // у dev виводить у консоль відсутні ключі
    debug: import.meta.env.DEV,
  });

// <html lang> має відповідати мові інтерфейсу: для доступності й SEO
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
});
document.documentElement.lang = i18n.resolvedLanguage ?? "en";

export default i18n;
