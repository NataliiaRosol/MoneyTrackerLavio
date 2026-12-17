import { useState } from "react";
import { getErrorMessage } from "@/shared/api";
import { Button, Card, FieldError, InfoNote, Modal, Text } from "@/shared/ui";
import type { Account } from "./accounts.api";
import { useDeleteAccount } from "./accounts.hooks";
import { useTranslation } from "react-i18next";

type DeleteAccountCardProps = {
  account: Account;
  onDeleted: () => void;
};

function DeleteAccountCard({ account, onDeleted }: DeleteAccountCardProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const deleteAccount = useDeleteAccount();

  const onConfirm = () =>
    deleteAccount.mutate(account.id, { onSuccess: onDeleted });

  return (
    <Card className="flex flex-col items-start gap-4">
      <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-16 font-semibold text-ink">
            {t("accounts.delete.title")}
          </h2>
          <Text size="xs" className="text-muted">
            {t("accounts.delete.description")}
          </Text>
        </div>
        <Button
          variant="cancel"
          className="h-11 w-full sm:w-48"
          onClick={() => setOpen(true)}
        >
          {t("accounts.delete.button")}
        </Button>
      </div>

      <Modal
        open={open}
        onOpenChange={setOpen}
        // помилку скидаємо, коли модалка вже зникла, інакше вона стрибне по висоті під час анімації
        onOpenChangeComplete={(isOpen) => !isOpen && deleteAccount.reset()}
        variant="destructive"
        title={t("accounts.delete.confirmTitle", { name: account.name })}
        confirmText={t("common.delete")}
        onConfirm={onConfirm}
        confirmDisabled={deleteAccount.isPending}
      >
        <div className="flex flex-col gap-3">
          <InfoNote
            title={t("accounts.delete.irreversible")}
            className="bg-cream"
          >
            {t("accounts.delete.warning")}
          </InfoNote>
          {deleteAccount.error && (
            <FieldError
              errors={[{ message: getErrorMessage(deleteAccount.error) }]}
            />
          )}
        </div>
      </Modal>
    </Card>
  );
}

export { DeleteAccountCard };
export type { DeleteAccountCardProps };
