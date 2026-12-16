import { format, parseISO } from "date-fns";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAccounts, type Account } from "@/features/accounts";
import { useMe } from "@/features/auth";
import {
  CATEGORY_TYPE_LABEL_KEYS,
  CATEGORY_TYPES,
  useCategories,
  type Category,
} from "@/features/categories";
import { getErrorMessage, type ErrorMessageOverrides } from "@/shared/api";
import {
  DatePicker,
  Field,
  FieldDescription,
  FieldError,
  Form,
  Input,
  Modal,
  SearchSelect,
  SegmentedControl,
  Select,
  Text,
} from "@/shared/ui";
import type {
  CreateTransactionInput,
  Transaction,
  UpdateTransactionInput,
} from "./transactions.api";
import {
  useCreateTransaction,
  useUpdateTransaction,
} from "./transactions.hooks";
import type { ParseKeys } from "i18next";
import i18n from "@/shared/i18n";
import { Trans, useTranslation } from "react-i18next";

const FORM_ID = "transaction-form";

const transactionSchema = z.object({
  type: z.enum(CATEGORY_TYPES),
  amount: z
    .string()
    .transform((value) => value.replace(/\s/g, "").replace(",", "."))
    .pipe(
      z
        .string()
        .min(1, "validation.amountRequired")
        .regex(/^\d{1,15}(\.\d{1,2})?$/, "validation.amountFormatPositive")
        .refine((value) => Number(value) > 0, "validation.amountPositive"),
    ),
  date: z.date(),
  accountId: z.string().min(1, "validation.accountRequired"),
  categoryId: z.string().min(1, "validation.categoryRequired"),
  description: z.string().trim().max(255, "validation.max255"),
});

type TransactionFormInput = z.input<typeof transactionSchema>;
type TransactionFormValues = z.output<typeof transactionSchema>;

const getTypeItems = (t: (key: ParseKeys) => string) =>
  CATEGORY_TYPES.map((type) => ({
    value: type,
    label: t(CATEGORY_TYPE_LABEL_KEYS[type]),
  }));

// при редагуванні транзакцію не додають, а переносять на інший рахунок
const UPDATE_ERROR_MESSAGES: ErrorMessageOverrides = {
  ACCOUNT_ARCHIVED: "transactions.errors.moveToArchived",
};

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
    // рахунок за замовчуванням із налаштувань, якщо він є серед доступних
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

function toInput(values: TransactionFormValues): CreateTransactionInput {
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
function getChanges(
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

type TransactionFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // не передано — створення нової транзакції
  transaction?: Transaction | null;
  // рахунок нової транзакції замість типового з налаштувань, напр. на сторінці рахунку
  defaultAccountId?: string;
  // після успішного збереження, коли модалка вже закривається
  onSuccess?: () => void;
};

function TransactionFormModal({
  open,
  onOpenChange,
  transaction = null,
  defaultAccountId,
  onSuccess,
}: TransactionFormModalProps) {
  const { t } = useTranslation();
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  // архівні теж, бо транзакція, яку редагуємо, може бути саме на такому рахунку
  const { data: allAccounts } = useAccounts({ includeArchived: true });
  const { data: categories } = useCategories();
  const { data: me } = useMe();

  // бекенд приймає транзакції лише на власні неархівні рахунки;
  // поточний рахунок транзакції лишаємо в списку, навіть якщо він уже в архіві
  const accounts = allAccounts?.filter(
    (account) =>
      account.isMine &&
      (!account.archived || account.id === transaction?.accountId),
  );
  const ready = !!accounts && !!categories;
  const isPending = createTransaction.isPending || updateTransaction.isPending;

  const onSubmit = async (values: TransactionFormValues) => {
    const input = toInput(values);

    if (transaction) {
      const changes = getChanges(transaction, input);
      // порожній PATCH бекенд не приймає, та й запит тоді не потрібен
      if (Object.keys(changes).length > 0) {
        await updateTransaction.mutateAsync({ id: transaction.id, ...changes });
      }
    } else {
      await createTransaction.mutateAsync({
        ...input,
        description: input.description || undefined,
      });
    }

    onOpenChange(false);
    onSuccess?.();
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={
        transaction
          ? t("transactions.form.editTitle")
          : t("transactions.form.createTitle")
      }
      description={
        transaction
          ? t("transactions.form.editDescription")
          : t("transactions.form.createDescription")
      }
      confirmText={
        transaction
          ? t("accounts.settings.submit")
          : t("transactions.form.save")
      }
      formId={FORM_ID}
      confirmDisabled={!ready || accounts.length === 0 || isPending}
      className="w-160"
    >
      {/* форму монтуємо, коли є рахунки й категорії: від них залежать значення за замовчуванням */}
      {ready ? (
        <TransactionForm
          key={transaction?.id ?? "new"}
          transaction={transaction}
          accounts={accounts}
          categories={categories}
          defaultAccountId={defaultAccountId ?? me?.defaultAccountId ?? null}
          onSubmit={onSubmit}
        />
      ) : (
        <Text size="sm" className="text-muted">
          {t("common.loadingEllipsis")}
        </Text>
      )}
    </Modal>
  );
}

type TransactionFormProps = {
  transaction: Transaction | null;
  accounts: Account[];
  categories: Category[];
  defaultAccountId: string | null;
  onSubmit: (values: TransactionFormValues) => Promise<void>;
};

function TransactionForm({
  transaction,
  accounts,
  categories,
  defaultAccountId,
  onSubmit,
}: TransactionFormProps) {
  const { t } = useTranslation();
  const form = useForm<TransactionFormInput, unknown, TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: toFormValues(transaction, accounts, defaultAccountId),
  });
  const {
    register,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = form;
  const [type, accountId] = useWatch({ control, name: ["type", "accountId"] });

  const currency = accounts.find(({ id }) => id === accountId)?.currency;

  const accountItems = accounts.map((account) => ({
    value: account.id,
    label: `${account.name} · ${account.currency}${account.archived ? t("common.archivedSuffix") : ""}`,
  }));

  const categoryItems = categories
    .filter((category) => category.type === type)
    .map((category) => ({ value: category.id, label: category.name }));

  const handleSubmit = async (values: TransactionFormValues) => {
    try {
      await onSubmit(values);
    } catch (error) {
      const overrides = transaction ? UPDATE_ERROR_MESSAGES : {};
      form.setError("root", { message: getErrorMessage(error, overrides) });
    }
  };

  return (
    <Form id={FORM_ID} form={form} onSubmit={handleSubmit} className="gap-5">
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <SegmentedControl
            aria-label={t("transactions.form.type")}
            items={getTypeItems(t)}
            value={field.value}
            onValueChange={(next) => {
              field.onChange(next);
              // категорія іншого типу до нової транзакції не підходить — скидаємо її
              const category = categories.find(
                ({ id }) => id === getValues("categoryId"),
              );
              if (category && category.type !== next)
                setValue("categoryId", "");
            }}
          />
        )}
      />

      <div className="grid grid-cols-2 items-start gap-4">
        <Field data-invalid={!!errors.amount}>
          <Input
            label={t("transactions.form.amount")}
            inputMode="decimal"
            autoComplete="off"
            placeholder={t("transactions.form.amountPlaceholder")}
            suffix={currency}
            aria-invalid={!!errors.amount}
            {...register("amount")}
          />
          <FieldError errors={[errors.amount]} />
        </Field>

        <Field>
          <Controller
            control={control}
            name="date"
            render={({ field }) => (
              <DatePicker
                label={t("transactions.details.date")}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </Field>

        <Field data-invalid={!!errors.accountId}>
          <Controller
            control={control}
            name="accountId"
            render={({ field }) => (
              <Select
                label={t("transactions.details.account")}
                items={accountItems}
                placeholder={t("transactions.form.chooseAccount")}
                name={field.name}
                value={field.value || null}
                onValueChange={(value) => value && field.onChange(value)}
                disabled={accounts.length === 0}
                aria-invalid={!!errors.accountId}
              />
            )}
          />
          {accounts.length === 0 ? (
            <FieldDescription className="text-12">
              <Trans
                i18nKey="transactions.form.noAccounts"
                components={{ link: <Link to="/accounts" /> }}
              />
            </FieldDescription>
          ) : (
            <FieldError errors={[errors.accountId]} />
          )}
        </Field>

        <Field data-invalid={!!errors.categoryId}>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <SearchSelect
                label={t("transactions.details.category")}
                items={categoryItems}
                placeholder={t("transactions.form.chooseCategory")}
                searchPlaceholder={t("transactions.searchCategory")}
                emptyText={t("transactions.noCategoryMatch")}
                name={field.name}
                value={field.value || null}
                onValueChange={(value) => value && field.onChange(value)}
                disabled={categoryItems.length === 0}
                aria-invalid={!!errors.categoryId}
              />
            )}
          />
          {categoryItems.length === 0 ? (
            <FieldDescription className="text-12">
              <Trans
                i18nKey="transactions.form.noCategories"
                components={{ link: <Link to="/categories" /> }}
              />
            </FieldDescription>
          ) : (
            <FieldError errors={[errors.categoryId]} />
          )}
        </Field>
      </div>

      <Field data-invalid={!!errors.description}>
        <Input
          label={t("transactions.details.description")}
          autoComplete="off"
          placeholder={t("transactions.form.descriptionPlaceholder")}
          maxLength={255}
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        <FieldError errors={[errors.description]} />
      </Field>

      <FieldError errors={[errors.root]} />
    </Form>
  );
}

export { TransactionFormModal };
export type { TransactionFormModalProps };
