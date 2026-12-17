import { z } from "zod";
import type { IconName } from "@/shared/icons";
import {
  ACCOUNT_TYPES,
  CURRENCIES,
  MEMBER_ROLES,
  type Account,
  type AccountRole,
  type AccountType,
  type Currency,
} from "./accounts.api";
import type { ParseKeys } from "i18next";

// ті самі обмеження, що й на бекенді: і при створенні, і при перейменуванні
export const accountNameSchema = z
  .string()
  .trim()
  .min(1, "validation.accountNameRequired")
  .max(50, "validation.max50");

// *_LABEL_KEYS — ключі перекладу, текст береться через t() під час рендеру
export const CURRENCY_LABEL_KEYS: Record<Currency, ParseKeys> = {
  UAH: "currencies.UAH",
  USD: "currencies.USD",
  EUR: "currencies.EUR",
};

// пункти для Select валюти
export function getCurrencyItems(t: (key: ParseKeys) => string) {
  return CURRENCIES.map((currency) => ({
    value: currency,
    label: t(CURRENCY_LABEL_KEYS[currency]),
  }));
}

export const ACCOUNT_TYPE_LABEL_KEYS: Record<AccountType, ParseKeys> = {
  CARD: "accounts.types.CARD",
  CASH: "accounts.types.CASH",
  SAVINGS: "accounts.types.SAVINGS",
  OTHER: "accounts.types.OTHER",
};

// іконка за замовчуванням, якщо в рахунку не вибрана власна
export const ACCOUNT_TYPE_ICON_NAMES: Record<AccountType, IconName> = {
  CARD: "credit-card",
  CASH: "banknote",
  SAVINGS: "piggy-bank",
  OTHER: "wallet",
};

// тип рахунку визначається вибраною іконкою: власна іконка з повного списку — це OTHER
export function getAccountTypeByIcon(icon: IconName): AccountType {
  return (
    ACCOUNT_TYPES.find((type) => ACCOUNT_TYPE_ICON_NAMES[type] === icon) ??
    "OTHER"
  );
}

export const ACCOUNT_ROLE_LABEL_KEYS: Record<AccountRole, ParseKeys> = {
  OWNER: "accounts.roles.OWNER",
  EDITOR: "accounts.roles.EDITOR",
  VIEWER: "accounts.roles.VIEWER",
};

// імʼя власника для підписів «власник: Оля»; без імені — email
export function getOwnerName(account: Account): string {
  return account.owner.name || account.owner.email;
}

// пункти для Select ролі учасника чи запрошеного
export function getMemberRoleItems(t: (key: ParseKeys) => string) {
  return MEMBER_ROLES.map((role) => ({
    value: role,
    label: t(ACCOUNT_ROLE_LABEL_KEYS[role]),
  }));
}
