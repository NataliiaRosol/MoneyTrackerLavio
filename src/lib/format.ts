import type { Language } from "@/shared/i18n";

// мова інтерфейсу → локаль для Intl (en-GB: тиждень з понеділка, дата день/місяць)
const LOCALES: Record<Language, string> = {
  en: "en-GB",
  uk: "uk-UA",
};

// Локаль передається явно, а не читається з i18n у момент виклику: React Compiler
// кешує результат за аргументами, і прихованої залежності від мови не побачив би —
// після перемикання мови суми й дати лишалися б у старому форматі.
// У компонентах форматери беруться з useFormatters.
function createFormatters(locale: string) {
  // суми з бекенду приходять рядком (Decimal), для показу точності Number вистачає
  const moneyFormats = new Map<string, Intl.NumberFormat>();

  function formatMoney(amount: string | number, currency: string): string {
    let moneyFormat = moneyFormats.get(currency);
    if (!moneyFormat) {
      moneyFormat = new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
      });
      moneyFormats.set(currency, moneyFormat);
    }
    return moneyFormat.format(Number(amount));
  }

  // дата транзакції — @db.Date, приходить як північ UTC, тому форматуємо в UTC, щоб день не зсунувся
  const dateFormat = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });

  // «06.11.2026» / «06/11/2026»
  function formatDate(date: string): string {
    return dateFormat.format(new Date(date));
  }

  const shortDateFormat = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // дата, вибрана в календарі (локальна, не UTC): «06.11.2026» / «06/11/2026»
  function formatShortDate(date: Date): string {
    return shortDateFormat.format(date);
  }

  const longDateFormat = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  // «четвер, 6 листопада 2026 р.» / «Thursday, November 6, 2026»; як і formatDate, у UTC
  function formatLongDate(date: string): string {
    return longDateFormat.format(new Date(date));
  }

  // month без day дає називний відмінок: «листопад», а не «листопада»
  const monthFormat = new Intl.DateTimeFormat(locale, {
    month: "long",
    timeZone: "UTC",
  });

  // «листопад» / «November»; у UTC, бо бекенд рахує межі місяця в UTC
  function formatMonth(date: Date): string {
    return monthFormat.format(date);
  }

  // «Листопад 2026» / «November 2026»; у UTC, бо бекенд рахує межі місяця в UTC
  function formatMonthYear(date: Date): string {
    const month = formatMonth(date);
    return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getUTCFullYear()}`;
  }

  const rateFormat = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // «1 USD = 41,20 UAH · 1 EUR = 45,00 UAH»; курси НБУ завжди відносно гривні
  function formatRates(rates: Record<string, string>): string {
    return Object.entries(rates)
      .filter(([currency]) => currency !== "UAH")
      .map(
        ([currency, rate]) =>
          `1 ${currency} = ${rateFormat.format(Number(rate))} UAH`,
      )
      .join(" · ");
  }

  return {
    formatDate,
    formatLongDate,
    formatMoney,
    formatMonth,
    formatMonthYear,
    formatRates,
    formatShortDate,
  };
}

type Formatters = ReturnType<typeof createFormatters>;

// Intl-форматери дорогі у створенні, тому набір один на локаль. Та сама мова дає
// той самий об'єкт (компілятор нічого не перераховує), інша — новий
const formattersByLocale = new Map<string, Formatters>();

function getFormatters(language: string | undefined): Formatters {
  const locale = LOCALES[language as Language] ?? LOCALES.en;
  let formatters = formattersByLocale.get(locale);
  if (!formatters) {
    formatters = createFormatters(locale);
    formattersByLocale.set(locale, formatters);
  }
  return formatters;
}

export { getFormatters };
export type { Formatters };
