import {
  endOfMonth,
  endOfYear,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
} from "date-fns";
import { useAccounts } from "@/features/accounts";
import {
  CATEGORY_TYPES,
  useAccountCategories,
  useCategories,
  type CategoryType,
} from "@/features/categories";
import { cn } from "@/lib/utils";
import {
  Button,
  Card,
  DateRangePicker,
  Input,
  SearchSelect,
  Select,
  type DateRangePreset,
} from "@/shared/ui";
import {
  AMOUNT_INPUT_PATTERN,
  EMPTY_TRANSACTION_FILTERS,
  hasActiveFilters,
  isAmountRangeInvalid,
  type TransactionFiltersValue,
} from "./transactionFilters.model";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";

// Select не вміє в null-пункт, тож «усі» позначаємо окремим значенням
const ALL = "all";

const getTypeItems = (t: TFunction) =>
  [
    { value: ALL, label: t("transactions.filters.allTypes") },
    { value: "EXPENSE", label: t("transactions.filters.expenses") },
    { value: "INCOME", label: t("transactions.filters.income") },
  ] satisfies { value: typeof ALL | CategoryType; label: string }[];

function getPeriodPresets(t: TFunction, today = new Date()): DateRangePreset[] {
  const lastMonth = subMonths(today, 1);

  return [
    {
      label: t("transactions.filters.thisMonth"),
      range: { from: startOfMonth(today), to: endOfMonth(today) },
    },
    {
      label: t("transactions.filters.lastMonth"),
      range: { from: startOfMonth(lastMonth), to: endOfMonth(lastMonth) },
    },
    {
      label: t("transactions.filters.last30Days"),
      range: { from: subDays(today, 29), to: today },
    },
    {
      label: t("transactions.filters.thisYear"),
      range: { from: startOfYear(today), to: endOfYear(today) },
    },
  ];
}

type TransactionFiltersProps = {
  value: TransactionFiltersValue;
  onChange: (value: TransactionFiltersValue) => void;
} & (
  | { variant?: "full"; accountId?: never }
  // сторінка одного рахунку: рахунок уже обрано, тож лише період, категорія, тип і пошук
  | { variant: "account"; accountId: string }
);

function TransactionFilters(props: TransactionFiltersProps) {
  const { value, onChange } = props;
  const { t } = useTranslation();
  const isFull = props.variant !== "account";
  // архівні теж: їхні транзакції нікуди не зникають
  const { data: accounts = [] } = useAccounts({ includeArchived: true });

  // Категорії транзакції — це категорії власника її рахунку, тож у чужому спільному рахунку
  // мої не підходять. Чиї показує фільтр: власника чужого рахунку; null — мої (свій рахунок
  // чи «усі рахунки», де транзакції чужих рахунків за категорією не відфільтрувати)
  const categoryOwnerOf = (accountId: string | null) => {
    const account = accounts.find(({ id }) => id === accountId);
    return account && !account.isMine ? account.ownerId : null;
  };

  // рахунок, у межах якого фільтруємо: на сторінці рахунку — він сам, у повному варіанті — обраний
  const scopeAccountId = (isFull ? value.accountId : props.accountId) ?? null;
  const foreignAccountId = categoryOwnerOf(scopeAccountId)
    ? scopeAccountId
    : null;
  const ownCategories = useCategories();
  // порожній id — запиту немає
  const accountCategories = useAccountCategories(foreignAccountId ?? "");
  const categories =
    (foreignAccountId ? accountCategories.data : ownCategories.data) ?? [];

  const update = (patch: Partial<TransactionFiltersValue>) =>
    onChange({ ...value, ...patch });

  const changeAccount = (accountId: string | null) => {
    // категорія іншого власника в новому списку не знайдеться — скидаємо її
    const keepCategory =
      categoryOwnerOf(accountId) === categoryOwnerOf(value.accountId);
    update({ accountId, categoryId: keepCategory ? value.categoryId : null });
  };

  const accountItems = [
    { value: ALL, label: t("transactions.filters.allAccounts") },
    ...accounts.map((account) => ({
      value: account.id,
      label: account.archived
        ? `${account.name}${t("common.archivedSuffix")}`
        : account.name,
    })),
  ];

  const categoryItems = [
    { value: ALL, label: t("transactions.filters.allCategories") },
    ...categories
      .filter((category) => !value.type || category.type === value.type)
      .map((category) => ({ value: category.id, label: category.name })),
  ];

  const changeType = (type: CategoryType | null) => {
    const category = categories.find(({ id }) => id === value.categoryId);
    // категорія іншого типу під новий фільтр не підходить — скидаємо її
    const keepCategory = !type || !category || category.type === type;
    update({ type, categoryId: keepCategory ? value.categoryId : null });
  };

  const changeAmount = (key: "minAmount" | "maxAmount", amount: string) => {
    if (AMOUNT_INPUT_PATTERN.test(amount)) update({ [key]: amount });
  };

  const amountInvalid = isAmountRangeInvalid(value);

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex min-h-5 items-center justify-between gap-4">
        <h2 className="text-16 font-semibold text-ink">
          {t("transactions.filters.title")}
        </h2>
        {hasActiveFilters(value) && (
          <Button
            variant="link"
            className="text-12"
            onClick={() => onChange(EMPTY_TRANSACTION_FILTERS)}
          >
            {t("common.resetFilters")}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        <DateRangePicker
          label={t("transactions.filters.period")}
          placeholder={t("transactions.filters.allTime")}
          value={value.period}
          onChange={(period) => update({ period })}
          presets={getPeriodPresets(t)}
        />

        {isFull && (
          <Select
            label={t("transactions.details.account")}
            items={accountItems}
            value={value.accountId ?? ALL}
            onValueChange={(id) => changeAccount(id && id !== ALL ? id : null)}
          />
        )}

        <SearchSelect
          label={t("transactions.details.category")}
          items={categoryItems}
          searchPlaceholder={t("transactions.searchCategory")}
          emptyText={t("transactions.noCategoryMatch")}
          value={value.categoryId ?? ALL}
          onValueChange={(id) =>
            update({ categoryId: id && id !== ALL ? id : null })
          }
        />

        <Select
          label={t("transactions.filters.type")}
          items={getTypeItems(t)}
          value={value.type ?? ALL}
          onValueChange={(type) =>
            changeType(CATEGORY_TYPES.find((t) => t === type) ?? null)
          }
        />

        {/* у повному варіанті пошук відкриває другий рядок разом із сумами, тож займає дві колонки */}
        <div className={cn(isFull && "md:col-span-2")}>
          <Input
            label={t("common.search")}
            type="search"
            placeholder={t("transactions.filters.searchPlaceholder")}
            maxLength={100}
            value={value.search}
            onChange={(event) => update({ search: event.target.value })}
          />
        </div>

        {isFull && (
          <>
            <Input
              label={t("transactions.filters.amountFrom")}
              inputMode="decimal"
              placeholder="0"
              value={value.minAmount}
              aria-invalid={amountInvalid || undefined}
              onChange={(event) =>
                changeAmount("minAmount", event.target.value)
              }
            />

            <Input
              label={t("transactions.filters.amountTo")}
              inputMode="decimal"
              placeholder={t("transactions.filters.noLimit")}
              value={value.maxAmount}
              aria-invalid={amountInvalid || undefined}
              onChange={(event) =>
                changeAmount("maxAmount", event.target.value)
              }
            />
          </>
        )}
      </div>

      {amountInvalid && (
        <p role="alert" className="text-12 text-rose">
          {t("transactions.filters.amountRangeInvalid")}
        </p>
      )}
    </Card>
  );
}

export { TransactionFilters };
export type { TransactionFiltersProps };
