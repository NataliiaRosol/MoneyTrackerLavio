import { describe, expect, it } from "vitest";
import type { Account } from "@/features/accounts";
import {
  getChanges,
  getWritableAccounts,
  parseAmountInput,
  toInput,
} from "./transactionForm.model";
import type { CreateTransactionInput, Transaction } from "./transactions.api";

describe("parseAmountInput", () => {
  it.each([
    ["100", "100"],
    ["1250.5", "1250.5"],
    ["1250,5", "1250.5"],
    ["1 250,50", "1250.50"],
    ["0,01", "0.01"],
    ["999999999999999", "999999999999999"],
  ])("приймає «%s» → %s", (value, expected) => {
    expect(parseAmountInput(value)).toBe(expected);
  });

  it.each([
    ["порожнє поле", ""],
    ["лише пробіли", "  "],
    ["нуль", "0"],
    ["нуль з копійками", "0,00"],
    ["відʼємна сума", "-5"],
    ["понад 2 знаки після крапки", "1.234"],
    ["понад 15 цифр", "1234567890123456"],
    ["недописана дробова частина", "12,"],
    ["не число", "abc"],
  ])("повертає null: %s", (_, value) => {
    expect(parseAmountInput(value)).toBeNull();
  });
});

describe("getWritableAccounts", () => {
  const account = (id: string, overrides: Partial<Account> = {}) =>
    ({
      id,
      ownerId: "me",
      role: "OWNER",
      archived: false,
      ...overrides,
    }) as Account;
  const transactionIn = (accountId: string) => ({ accountId }) as Transaction;
  const ids = (accounts: Account[]) => accounts.map(({ id }) => id);

  const own = account("own");
  const archived = account("archived", { archived: true });
  const otherArchived = account("other-archived", { archived: true });
  const editable = account("editable", { ownerId: "olia", role: "EDITOR" });
  const readOnly = account("read-only", { ownerId: "olia", role: "VIEWER" });
  const accounts = [own, archived, otherArchived, editable, readOnly];

  it("для нової транзакції прибирає архівні рахунки та рахунки VIEWER", () => {
    expect(ids(getWritableAccounts(accounts, null))).toEqual([
      "own",
      "editable",
    ]);
  });

  it("при редагуванні лишає тільки рахунки того самого власника", () => {
    expect(ids(getWritableAccounts(accounts, transactionIn("own")))).toEqual([
      "own",
    ]);
    expect(
      ids(getWritableAccounts(accounts, transactionIn("editable"))),
    ).toEqual(["editable"]);
  });

  it("при редагуванні лишає поточний архівний рахунок, але не інші архівні", () => {
    expect(
      ids(getWritableAccounts(accounts, transactionIn("archived"))),
    ).toEqual(["own", "archived"]);
  });
});

describe("toInput", () => {
  it("форматує дату в локальному часі, без зсуву дня", () => {
    const input = toInput({
      type: "EXPENSE",
      accountId: "account-1",
      categoryId: "category-1",
      amount: "100",
      date: new Date(2026, 0, 5),
      description: "Кава",
    });

    expect(input).toEqual({
      accountId: "account-1",
      categoryId: "category-1",
      amount: "100",
      date: "2026-01-05",
      description: "Кава",
    });
  });
});

describe("getChanges", () => {
  const transaction = {
    accountId: "account-1",
    categoryId: "category-1",
    amount: "100.5",
    date: "2026-01-05T00:00:00.000Z",
    description: "Кава",
  } as Transaction;
  const unchanged: CreateTransactionInput = {
    accountId: "account-1",
    categoryId: "category-1",
    amount: "100.5",
    date: "2026-01-05",
    description: "Кава",
  };

  it("повертає порожній обʼєкт, якщо нічого не змінилося", () => {
    expect(getChanges(transaction, unchanged)).toEqual({});
  });

  it("порівнює суму як число: 100.50 — це ті самі 100.5", () => {
    expect(getChanges(transaction, { ...unchanged, amount: "100.50" })).toEqual(
      {},
    );
  });

  it.each<Partial<CreateTransactionInput>>([
    { accountId: "account-2" },
    { categoryId: "category-2" },
    { amount: "200" },
    { date: "2026-01-06" },
    { description: "Чай" },
  ])("повертає лише змінене поле: %o", (change) => {
    expect(getChanges(transaction, { ...unchanged, ...change })).toEqual(
      change,
    );
  });

  it("шле null, якщо опис очистили", () => {
    expect(getChanges(transaction, { ...unchanged, description: "" })).toEqual({
      description: null,
    });
  });

  it("не вважає зміною порожній опис, якщо його й не було", () => {
    expect(
      getChanges(
        { ...transaction, description: null },
        { ...unchanged, description: "" },
      ),
    ).toEqual({});
  });
});
