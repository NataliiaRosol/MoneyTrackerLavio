import { CATEGORY_TYPE_LABEL_KEYS } from "@/features/categories";
import { useFormatters } from "@/lib/useFormatters";
import { getErrorMessage } from "@/shared/api";
import { FieldError, InfoNote, Modal } from "@/shared/ui";
import type { Transaction } from "./transactions.api";
import { useDeleteTransaction } from "./transactions.hooks";
import { useTranslation } from "react-i18next";

type DeleteTransactionModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: Transaction | null;
  // після успішного видалення, коли модалка вже закривається
  onSuccess?: () => void;
};

function DeleteTransactionModal({
  open,
  onOpenChange,
  transaction,
  onSuccess,
}: DeleteTransactionModalProps) {
  const { t } = useTranslation();
  const { formatDate, formatMoney } = useFormatters();
  const deleteTransaction = useDeleteTransaction();

  const onConfirm = () => {
    if (!transaction) return;
    deleteTransaction.mutate(transaction.id, {
      onSuccess: () => {
        onOpenChange(false);
        onSuccess?.();
      },
    });
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      // помилку скидаємо, коли модалка вже зникла, інакше вона стрибне по висоті під час анімації
      onOpenChangeComplete={(isOpen) => !isOpen && deleteTransaction.reset()}
      variant="destructive"
      title={t("transactions.delete.title")}
      description={
        transaction &&
        `${t(CATEGORY_TYPE_LABEL_KEYS[transaction.category.type])} ${formatMoney(transaction.amount, transaction.account.currency)} · ${transaction.category.name} · ${formatDate(transaction.date)}`
      }
      confirmText={t("common.delete")}
      onConfirm={onConfirm}
      confirmDisabled={deleteTransaction.isPending}
    >
      <div className="flex flex-col gap-3">
        <InfoNote title={t("common.irreversible")} className="bg-cream">
          {t("transactions.delete.warning", {
            account: transaction?.account.name,
          })}
        </InfoNote>
        {deleteTransaction.error && (
          <FieldError
            errors={[{ message: getErrorMessage(deleteTransaction.error) }]}
          />
        )}
      </div>
    </Modal>
  );
}

export { DeleteTransactionModal };
export type { DeleteTransactionModalProps };
