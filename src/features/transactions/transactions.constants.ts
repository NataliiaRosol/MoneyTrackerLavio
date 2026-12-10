import type { TransactionSort } from "./transactions.api";
import type { ParseKeys } from "i18next";

// ключі перекладу, текст береться через t() під час рендеру
export const TRANSACTION_SORT_LABEL_KEYS: Record<TransactionSort, ParseKeys> = {
  date_desc: "transactions.sort.date_desc",
  date_asc: "transactions.sort.date_asc",
};
