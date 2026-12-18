import { format, parseISO } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Account } from "@/features/accounts";
import { CATEGORY_TYPES } from "@/features/categories";
import i18n from "@/shared/i18n";
import type {
  CreateTransactionInput,
  Transaction,
  UpdateTransactionInput,
} from "./transactions.api";

const amountSchema = z
  .string()
  .transform((value) => value.replace(/\s/g, "").replace(",", "."))
  .pipe(
    z
      .string()
      .min(1, "validation.amountRequired")
      .regex(/^\d{1,15}(\.\d{1,2})?$/, "validation.amountFormatPositive")
      .refine((value) => Number(value) > 0, "validation.amountPositive"),
  );

export const transactionSchema = z.object({
  type: z.enum(CATEGORY_TYPES),
  amount: amountSchema,
  date: z.date(),
  accountId: z.string().min(1, "validation.accountRequired"),
  categoryId: z.string().min(1, "validation.categoryRequired"),
  description: z.string().trim().max(255, "validation.max255"),
});

export type TransactionFormInput = z.input<typeof transactionSchema>;
export type TransactionFormValues = z.output<typeof transactionSchema>;

// сума з поля, поки її ще вводять: "1 250,5" → "1250.5"; null, доки вона не валідна
export function parseAmountInput(value: string): string | null {
  const result = amountSchema.safeParse(value);
  return result.success ? result.data : null;
}

// Рахунки, на які можна записати транзакцію: власні та ті, де юзер EDITOR, крім архівних.
// При редагуванні поточний рахунок лишається, навіть якщо він уже в архіві, а перенести
// транзакцію бекенд дозволяє лише в межах рахунків того самого власника
export function getWritableAccounts(
  accounts: Account[],
  transaction: Transaction | null,
): Account[] {
  const current = transaction
    ? accounts.find(({ id }) => id === transaction.accountId)
    : undefined;

  return accounts.filter(
    (account) =>
      account.role !== "VIEWER" &&
      (!account.archived || account.id === transaction?.accountId) &&
      (!current || account.ownerId === current.ownerId),
  );
}

// "1250.5" → "1250,50" (uk) / "1250.50" (en): у тому ж вигляді, у якому суму вводять у поле.
// Схема приймає обидва роздільники
function toAmountInput(amount: string): string {
  const [whole, fraction = ""] = amount.split(".");
  const separator = i18n.resolvedLanguage === "uk" ? "," : ".";
  return `${whole}${separator}${fraction.replace(/0+$/, "").padEnd(2, "0")}`;
}

function toFormValues(
  transaction: Transaction | null,
  accounts: Account[],
  defaultAccountId: string | null,
): TransactionFormInput {
  if (!transaction) {
    // переданий рахунок (з налаштувань чи сторінки рахунку), якщо він серед доступних
    const defaultAccount =
      accounts.find(({ id }) => id === defaultAccountId) ?? accounts[0];

    return {
      type: "EXPENSE",
      amount: "",
      date: new Date(),
      accountId: defaultAccount?.id ?? "",
      categoryId: "",
      description: "",
    };
  }

  return {
    type: transaction.category.type,
    amount: toAmountInput(transaction.amount),
    // "YYYY-MM-DD" без часу date-fns читає як локальну північ — так само працює календар
    date: parseISO(transaction.date.slice(0, 10)),
    accountId: transaction.accountId,
    categoryId: transaction.categoryId,
    description: transaction.description ?? "",
  };
}

type UseTransactionFormOptions = {
  // null — нова транзакція
  transaction: Transaction | null;
  // з getWritableAccounts: від них залежить рахунок за замовчуванням
  accounts: Account[];
  defaultAccountId: string | null;
};

export function useTransactionForm({
  transaction,
  accounts,
  defaultAccountId,
}: UseTransactionFormOptions) {
  return useForm<TransactionFormInput, unknown, TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: toFormValues(transaction, accounts, defaultAccountId),
  });
}

export function toInput(values: TransactionFormValues): CreateTransactionInput {
  return {
    accountId: values.accountId,
    categoryId: values.categoryId,
    amount: values.amount,
    // дата з календаря — локальна північ, тож і форматуємо в локальному часі
    date: format(values.date, "yyyy-MM-dd"),
    description: values.description,
  };
}

// шлемо лише змінене: незмінний, але архівний рахунок бекенд відхилив би
export function getChanges(
  transaction: Transaction,
  input: CreateTransactionInput,
): UpdateTransactionInput {
  const description = input.description || null;

  return {
    ...(input.accountId !== transaction.accountId && {
      accountId: input.accountId,
    }),
    ...(input.categoryId !== transaction.categoryId && {
      categoryId: input.categoryId,
    }),
    ...(Number(input.amount) !== Number(transaction.amount) && {
      amount: input.amount,
    }),
    ...(input.date !== transaction.date.slice(0, 10) && { date: input.date }),
    ...(description !== transaction.description && { description }),
  };
}
