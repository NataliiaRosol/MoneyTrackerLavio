import { describe, expect, it } from "vitest";
import { getFormatters } from "./format";

const uk = getFormatters("uk");
const en = getFormatters("en");

// Intl ставить нерозривні пробіли, для порівняння замінюємо їх на звичайні
const normalizeSpaces = (value: string) => value.replace(/\s/g, " ");

describe("getFormatters", () => {
  it("повертає той самий обʼєкт для тієї самої мови", () => {
    expect(getFormatters("uk")).toBe(uk);
    expect(en).not.toBe(uk);
  });

  it.each([undefined, "fr"])("для мови %s бере англійську", (language) => {
    expect(getFormatters(language)).toBe(en);
  });
});

describe("formatMoney", () => {
  it("форматує суму за правилами мови", () => {
    expect(normalizeSpaces(uk.formatMoney("1250.5", "UAH"))).toBe("1 250,50 ₴");
    expect(en.formatMoney("1250.5", "EUR")).toBe("€1,250.50");
  });

  it("приймає і число, і рядок", () => {
    expect(en.formatMoney(10, "EUR")).toBe(en.formatMoney("10", "EUR"));
  });

  it("не плутає валюти між викликами", () => {
    expect(en.formatMoney(1, "EUR")).toBe("€1.00");
    expect(en.formatMoney(1, "GBP")).toBe("£1.00");
  });
});

describe("дати", () => {
  it("formatDate не зсуває день: дата приходить як північ UTC", () => {
    expect(uk.formatDate("2026-11-06T00:00:00.000Z")).toBe("06.11.2026");
    expect(en.formatDate("2026-11-06T00:00:00.000Z")).toBe("06/11/2026");
  });

  it("formatShortDate показує локальну дату з календаря", () => {
    expect(uk.formatShortDate(new Date(2026, 10, 6))).toBe("06.11.2026");
  });

  it("formatMonth дає називний відмінок", () => {
    expect(uk.formatMonth(new Date("2026-11-06"))).toBe("листопад");
  });

  it("formatMonthYear пише місяць з великої літери й рахує його в UTC", () => {
    const firstMoment = new Date("2026-11-01T00:00:00Z");
    const lastMoment = new Date("2026-11-30T23:59:59Z");

    expect(uk.formatMonthYear(firstMoment)).toBe("Листопад 2026");
    expect(uk.formatMonthYear(lastMoment)).toBe("Листопад 2026");
    expect(en.formatMonthYear(firstMoment)).toBe("November 2026");
  });
});

describe("formatRates", () => {
  it("показує курси до гривні й пропускає саму гривню", () => {
    expect(uk.formatRates({ UAH: "1", USD: "41.2", EUR: "45" })).toBe(
      "1 USD = 41,20 UAH · 1 EUR = 45,00 UAH",
    );
  });

  it("повертає порожній рядок, якщо курсів немає", () => {
    expect(uk.formatRates({})).toBe("");
  });
});
