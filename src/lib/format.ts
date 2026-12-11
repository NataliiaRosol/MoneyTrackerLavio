import i18n, { type Language } from "@/shared/i18n";

const LOCALES: Record<Language, string> = {
  en: "en-GB",
  uk: "uk-UA",
};

// локаль для Intl береться з поточної мови i18next у момент виклику
function getLocale(): string {
  return LOCALES[i18n.resolvedLanguage as Language] ?? LOCALES.en;
}

// Intl-форматери дорогі у створенні, тому кешуємо по одному на локаль
function byLocale<T>(create: (locale: string) => T): () => T {
  const cache = new Map<string, T>();
  return () => {
    const locale = getLocale();
    let formatter = cache.get(locale);
    if (!formatter) {
      formatter = create(locale);
      cache.set(locale, formatter);
    }
    return formatter;
  };
}

// суми з бекенду приходять рядком (Decimal), для показу точності Number вистачає
function formatMoney(amount: string | number, currency: string): string {
  return new Intl.NumberFormat(getLocale(), {
    style: "currency",
    currency,
  }).format(Number(amount));
}

// дата транзакції — @db.Date, приходить як північ UTC, тому форматуємо в UTC, щоб день не зсунувся
const dateFormat = byLocale(
  (locale) =>
    new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    }),
);

// «06.11.2026» / «06/11/2026»
function formatDate(date: string): string {
  return dateFormat().format(new Date(date));
}

const shortDateFormat = byLocale(
  (locale) =>
    new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
);

// дата, вибрана в календарі (локальна, не UTC): «06.11.2026» / «06/11/2026»
function formatShortDate(date: Date): string {
  return shortDateFormat().format(date);
}

const longDateFormat = byLocale(
  (locale) =>
    new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
);

// «четвер, 6 листопада 2026 р.» / «Thursday, November 6, 2026»; як і formatDate, у UTC
function formatLongDate(date: string): string {
  return longDateFormat().format(new Date(date));
}

// month без day дає називний відмінок: «листопад», а не «листопада»
const monthFormat = byLocale(
  (locale) =>
    new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }),
);

// «листопад» / «November»; у UTC, бо бекенд рахує межі місяця в UTC
function formatMonth(date: Date): string {
  return monthFormat().format(date);
}

// «Листопад 2026» / «November 2026»; у UTC, бо бекенд рахує межі місяця в UTC
function formatMonthYear(date: Date): string {
  const month = formatMonth(date);
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getUTCFullYear()}`;
}

const rateFormat = byLocale(
  (locale) =>
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
);

// «1 USD = 41,20 UAH · 1 EUR = 45,00 UAH»; курси НБУ завжди відносно гривні
function formatRates(rates: Record<string, string>): string {
  return Object.entries(rates)
    .filter(([currency]) => currency !== "UAH")
    .map(
      ([currency, rate]) =>
        `1 ${currency} = ${rateFormat().format(Number(rate))} UAH`,
    )
    .join(" · ");
}

export {
  formatDate,
  formatLongDate,
  formatMoney,
  formatMonth,
  formatMonthYear,
  formatRates,
  formatShortDate,
};
