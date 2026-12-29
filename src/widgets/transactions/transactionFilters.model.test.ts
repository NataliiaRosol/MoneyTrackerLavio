import { describe, expect, it } from "vitest";
import {
  AMOUNT_INPUT_PATTERN,
  EMPTY_TRANSACTION_FILTERS,
  hasActiveFilters,
  isAmountRangeInvalid,
  type TransactionFiltersValue,
} from "./transactionFilters.model";

const filters = (
  overrides: Partial<TransactionFiltersValue> = {},
): TransactionFiltersValue => ({ ...EMPTY_TRANSACTION_FILTERS, ...overrides });

describe("AMOUNT_INPUT_PATTERN", () => {
  it.each(["", "12", "12,", ",5", "12.3456", "123456789012345"])(
    "дозволяє вводити «%s»",
    (value) => {
      expect(value).toMatch(AMOUNT_INPUT_PATTERN);
    },
  );

  it.each(["-1", "abc", "1.2.3", "1.23456", "1234567890123456"])(
    "не дозволяє «%s»",
    (value) => {
      expect(value).not.toMatch(AMOUNT_INPUT_PATTERN);
    },
  );
});

describe("isAmountRangeInvalid", () => {
  it.each([
    { minAmount: "", maxAmount: "", expected: false },
    { minAmount: "100", maxAmount: "", expected: false },
    { minAmount: "", maxAmount: "100", expected: false },
    { minAmount: "50", maxAmount: "100", expected: false },
    { minAmount: "100", maxAmount: "100", expected: false },
    { minAmount: "100", maxAmount: "50", expected: true },
    // порівнюємо числа, а не рядки: "9" > "10" як рядок
    { minAmount: "9", maxAmount: "10", expected: false },
    { minAmount: "1,5", maxAmount: "1.4", expected: true },
    { minAmount: ",5", maxAmount: "1,", expected: false },
  ])(
    "від «$minAmount» до «$maxAmount» → $expected",
    ({ minAmount, maxAmount, expected }) => {
      expect(isAmountRangeInvalid(filters({ minAmount, maxAmount }))).toBe(
        expected,
      );
    },
  );
});

describe("hasActiveFilters", () => {
  it("повертає false для порожніх фільтрів", () => {
    expect(hasActiveFilters(EMPTY_TRANSACTION_FILTERS)).toBe(false);
  });

  it("ігнорує пошук лише з пробілів", () => {
    expect(hasActiveFilters(filters({ search: "   " }))).toBe(false);
  });

  it.each<Partial<TransactionFiltersValue>>([
    { period: { from: new Date(2026, 0, 1), to: undefined } },
    { accountId: "account-1" },
    { categoryId: "category-1" },
    { type: "INCOME" },
    { search: "кава" },
    { minAmount: "1" },
    { maxAmount: "1" },
  ])("повертає true, якщо заповнено одне поле: %o", (change) => {
    expect(hasActiveFilters(filters(change))).toBe(true);
  });
});
