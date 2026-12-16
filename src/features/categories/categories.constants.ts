import type { CategoryType } from "./categories.api";
import type { ParseKeys } from "i18next";

// ключі перекладу, текст береться через t() під час рендеру
export const CATEGORY_TYPE_LABEL_KEYS: Record<CategoryType, ParseKeys> = {
  EXPENSE: "categories.types.EXPENSE",
  INCOME: "categories.types.INCOME",
};
