import { useAccounts, type Account } from "@/features/accounts";
import { getErrorMessage, type ErrorMessageOverrides } from "@/shared/api";
import { Form, Modal, Text } from "@/shared/ui";
import type { Transaction } from "./transactions.api";
import { useUpdateTransaction } from "./transactions.hooks";
import {
  getChanges,
  getWritableAccounts,
  toInput,
  useTransactionForm,
  type TransactionFormValues,
} from "./transactionForm.model";
import { TransactionFormFields } from "./TransactionFormFields";
import { useTranslation } from "react-i18next";

const FORM_ID = "transaction-form";

// при редагуванні транзакцію не додають, а переносять на інший рахунок
const UPDATE_ERROR_MESSAGES: ErrorMessageOverrides = {
  ACCOUNT_ARCHIVED: "transactions.errors.moveToArchived",
};

type TransactionFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // нову транзакцію створюють на сторінці /transactions/new, модалка лише редагує
  transaction: Transaction | null;
  // після успішного збереження, коли модалка вже закривається
  onSuccess?: () => void;
};

function TransactionFormModal({
  open,
  onOpenChange,
  transaction,
  onSuccess,
}: TransactionFormModalProps) {
  const { t } = useTranslation();
  const updateTransaction = useUpdateTransaction();
  // архівні теж, бо транзакція, яку редагуємо, може бути саме на такому рахунку
  const { data: allAccounts } = useAccounts({ includeArchived: true });
  const accounts = allAccounts && getWritableAccounts(allAccounts, transaction);

  const onSubmit = async (values: TransactionFormValues) => {
    if (!transaction) return;
    const changes = getChanges(transaction, toInput(values));
    // порожній PATCH бекенд не приймає, та й запит тоді не потрібен
    if (Object.keys(changes).length > 0) {
      await updateTransaction.mutateAsync({ id: transaction.id, ...changes });
    }

    onOpenChange(false);
    onSuccess?.();
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t("transactions.form.editTitle")}
      description={t("transactions.form.editDescription")}
      confirmText={t("accounts.settings.submit")}
      formId={FORM_ID}
      confirmDisabled={
        !accounts || accounts.length === 0 || updateTransaction.isPending
      }
      className="w-160"
    >
      {/* форму монтуємо, коли є рахунки: від них залежать значення за замовчуванням */}
      {transaction && accounts ? (
        <EditTransactionForm
          key={transaction.id}
          transaction={transaction}
          accounts={accounts}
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

type EditTransactionFormProps = {
  transaction: Transaction;
  accounts: Account[];
  onSubmit: (values: TransactionFormValues) => Promise<void>;
};

function EditTransactionForm({
  transaction,
  accounts,
  onSubmit,
}: EditTransactionFormProps) {
  const form = useTransactionForm({
    transaction,
    accounts,
    defaultAccountId: null,
  });

  const handleSubmit = async (values: TransactionFormValues) => {
    try {
      await onSubmit(values);
    } catch (error) {
      form.setError("root", {
        message: getErrorMessage(error, UPDATE_ERROR_MESSAGES),
      });
    }
  };

  return (
    <Form id={FORM_ID} form={form} onSubmit={handleSubmit} className="gap-5">
      <TransactionFormFields accounts={accounts} />
    </Form>
  );
}

export { TransactionFormModal };
export type { TransactionFormModalProps };
