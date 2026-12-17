import { getOwnerName, type Account } from "@/features/accounts";
import { useMe } from "@/features/auth";
import { getErrorMessage } from "@/shared/api";
import { FieldError, InfoNote, Modal } from "@/shared/ui";
import { useLeaveAccount } from "./members.hooks";
import { useTranslation } from "react-i18next";

type LeaveAccountModalProps = {
  // чужий рахунок: власник вийти не може, лише видалити його
  account: Account;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // після виходу, коли доступу вже немає: напр. піти зі сторінки рахунку
  onLeft: () => void;
};

function LeaveAccountModal({
  account,
  open,
  onOpenChange,
  onLeft,
}: LeaveAccountModalProps) {
  const { t } = useTranslation();
  const { data: me } = useMe();
  const leave = useLeaveAccount();

  const onConfirm = () => {
    if (!me) return;
    leave.mutate(
      { accountId: account.id, userId: me.id },
      { onSuccess: onLeft },
    );
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      // помилку скидаємо, коли модалка вже зникла, інакше вона стрибне по висоті під час анімації
      onOpenChangeComplete={(isOpen) => !isOpen && leave.reset()}
      variant="destructive"
      title={t("members.leave.title")}
      // «Подорож EUR · власник: Оля»
      description={t("members.leave.description", {
        name: account.name,
        currency: account.currency,
        owner: getOwnerName(account),
      })}
      cancelText={t("members.leave.stay")}
      confirmText={t("members.leave.confirm")}
      onConfirm={onConfirm}
      confirmDisabled={!me || leave.isPending}
    >
      <div className="flex flex-col gap-3">
        <InfoNote>{t("members.leave.warning")}</InfoNote>
        {leave.error && (
          <FieldError errors={[{ message: getErrorMessage(leave.error) }]} />
        )}
      </div>
    </Modal>
  );
}

export { LeaveAccountModal };
export type { LeaveAccountModalProps };
