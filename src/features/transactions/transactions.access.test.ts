import { describe, expect, it } from "vitest";
import type { Account, AccountRole } from "@/features/accounts";
import {
  canModifyTransaction,
  isTransactionAuthor,
} from "./transactions.access";
import type { Transaction } from "./transactions.api";

const transactionBy = (authorId: string | null) =>
  ({ authorId }) as Transaction;
const accountWithRole = (role: AccountRole) => ({ role }) as Account;

describe("isTransactionAuthor", () => {
  it("повертає true, якщо юзер створив транзакцію", () => {
    expect(isTransactionAuthor(transactionBy("user-1"), "user-1")).toBe(true);
  });

  it("повертає false, якщо транзакцію створив інший юзер", () => {
    expect(isTransactionAuthor(transactionBy("user-1"), "user-2")).toBe(false);
  });

  it("повертає false, якщо автора видалено", () => {
    expect(isTransactionAuthor(transactionBy(null), "user-1")).toBe(false);
  });

  it("повертає false, якщо юзер ще не завантажений", () => {
    expect(isTransactionAuthor(transactionBy("user-1"), undefined)).toBe(false);
  });
});

describe("canModifyTransaction", () => {
  it.each<{ role: AccountRole; isAuthor: boolean; expected: boolean }>([
    { role: "OWNER", isAuthor: true, expected: true },
    { role: "OWNER", isAuthor: false, expected: true },
    { role: "EDITOR", isAuthor: true, expected: true },
    { role: "EDITOR", isAuthor: false, expected: false },
    { role: "VIEWER", isAuthor: true, expected: false },
    { role: "VIEWER", isAuthor: false, expected: false },
  ])("$role, автор: $isAuthor → $expected", ({ role, isAuthor, expected }) => {
    expect(canModifyTransaction(accountWithRole(role), isAuthor)).toBe(
      expected,
    );
  });

  it("забороняє зміни, якщо рахунок не знайдено", () => {
    expect(canModifyTransaction(undefined, true)).toBe(false);
  });
});
