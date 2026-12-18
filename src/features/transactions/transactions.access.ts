import type { Account } from "@/features/accounts";
import type { Transaction } from "./transactions.api";

// authorId null — автора видалено, тоді транзакція нічия
export function isTransactionAuthor(
  transaction: Transaction,
  userId: string | undefined,
): boolean {
  return !!transaction.authorId && transaction.authorId === userId;
}

// ті самі правила, що на бекенді: власник змінює будь-яку транзакцію рахунку, EDITOR — лише свою, VIEWER — жодної.
// account — рахунок транзакції зі списку рахунків: у самій транзакції ролі юзера немає
export function canModifyTransaction(
  account: Account | undefined,
  isAuthor: boolean,
): boolean {
  return account?.role === "OWNER" || (account?.role === "EDITOR" && isAuthor);
}
