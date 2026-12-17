import { Pencil, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  ACCOUNT_ROLE_LABEL_KEYS,
  AccountIcon,
  useAccounts,
  type Account,
} from "@/features/accounts";
import { useMe } from "@/features/auth";
import { CATEGORY_TYPE_LABEL_KEYS, CategoryIcon } from "@/features/categories";
import { useFormatters } from "@/lib/useFormatters";
import { cn } from "@/lib/utils";
import { Badge, Button, InfoNote, Modal } from "@/shared/ui";
import { DeleteTransactionModal } from "./DeleteTransactionModal";
import type { Transaction } from "./transactions.api";
import { TransactionFormModal } from "./TransactionFormModal";
import { useTranslation } from "react-i18next";

type TransactionDetailsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: Transaction | null;
};

function TransactionDetailsModal({
  open,
  onOpenChange,
  transaction,
}: TransactionDetailsModalProps) {
  const { t } = useTranslation();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { data: me } = useMe();

  // у транзакції немає ні ролі юзера, ні типу рахунку — беремо їх зі списку рахунків
  const { data: accounts } = useAccounts({ includeArchived: true });
  const account = accounts?.find(({ id }) => id === transaction?.accountId);

  // authorId null — автора видалено, тоді транзакція нічия
  const isAuthor = !!transaction?.authorId && transaction.authorId === me?.id;
  // ті самі правила, що на бекенді: власник змінює будь-яку транзакцію рахунку, EDITOR — лише свою, VIEWER — жодної
  const canModify =
    account?.role === "OWNER" || (account?.role === "EDITOR" && isAuthor);

  // після збереження чи видалення показані деталі вже неактуальні — закриваємо й їх
  const close = () => onOpenChange(false);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t("transactions.details.title")}
      className="w-160"
      footer={
        <div className="grid grid-cols-2 gap-4">
          <Button
            variant="cancel"
            className="h-11"
            disabled={!canModify}
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 aria-hidden className="size-4" />
            {t("common.delete")}
          </Button>
          <Button
            variant="active"
            className="h-11"
            disabled={!canModify}
            onClick={() => setEditOpen(true)}
          >
            <Pencil aria-hidden className="size-4" />
            {t("common.edit")}
          </Button>
        </div>
      }
    >
      {transaction && (
        <TransactionDetails
          transaction={transaction}
          account={account}
          isAuthor={isAuthor}
        />
      )}

      {/* вкладені модалки: «Скасувати» в них повертає назад до деталей */}
      <TransactionFormModal
        open={editOpen}
        onOpenChange={setEditOpen}
        transaction={transaction}
        onSuccess={close}
      />
      <DeleteTransactionModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        transaction={transaction}
        onSuccess={close}
      />
    </Modal>
  );
}

type TransactionDetailsProps = {
  transaction: Transaction;
  // повний рахунок зі списку; undefined, поки список вантажиться
  account: Account | undefined;
  isAuthor: boolean;
};

function TransactionDetails({
  transaction,
  account: fullAccount,
  isAuthor,
}: TransactionDetailsProps) {
  const { t } = useTranslation();
  const { formatDate, formatLongDate, formatMoney } = useFormatters();
  const { account, category, description } = transaction;
  const isIncome = category.type === "INCOME";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-3">
        <Badge
          variant={isIncome ? "success" : "danger"}
          className="px-2.5 py-1 text-13"
        >
          {t(CATEGORY_TYPE_LABEL_KEYS[category.type])}
        </Badge>

        <div className="flex flex-col gap-1">
          <p
            className={cn(
              "text-30 font-semibold tabular-nums",
              isIncome ? "text-teal" : "text-ink",
            )}
          >
            {/* сума з бекенду завжди додатна, знак беремо з типу категорії */}
            {isIncome ? "+" : "−"}
            {formatMoney(transaction.amount, account.currency)}
          </p>
          <p className="text-13 text-muted first-letter:uppercase">
            {formatLongDate(transaction.date)}
          </p>
        </div>
      </div>

      <dl className="flex flex-col rounded-2xl border border-surface">
        <DetailsRow
          // з нотаткою рядок вищий, тож підпис тримаємо навпроти назви рахунку: leading-8 — висота іконки
          label={
            <span className="leading-8">
              {t("transactions.details.account")}
            </span>
          }
          className="items-start"
        >
          <div className="flex flex-col gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <AccountIcon
                type={fullAccount?.type ?? "OTHER"}
                icon={account.icon}
                color={account.color}
                className="size-8"
              />
              <span className="truncate font-medium" title={account.name}>
                {account.name}
              </span>
              <Badge>{account.currency}</Badge>
              {fullAccount?.archived && <Badge>{t("common.archived")}</Badge>}
            </div>

            {/* роль важлива лише там, де є інші учасники */}
            {fullAccount?.isShared && (
              <TransactionRoleNote
                transaction={transaction}
                account={fullAccount}
                isAuthor={isAuthor}
              />
            )}
          </div>
        </DetailsRow>

        <DetailsRow label={t("transactions.details.category")}>
          <div className="flex min-w-0 items-center gap-3">
            <CategoryIcon
              icon={category.icon}
              color={category.color}
              className="size-8"
            />
            <span className="truncate font-medium" title={category.name}>
              {category.name}
            </span>
          </div>
        </DetailsRow>

        <DetailsRow label={t("transactions.details.date")}>
          <span className="tabular-nums">{formatDate(transaction.date)}</span>
        </DetailsRow>

        <DetailsRow
          label={t("transactions.details.description")}
          className="items-start"
        >
          {description ? (
            <p className="break-words whitespace-pre-line">{description}</p>
          ) : (
            <span className="text-gray">
              {t("transactions.details.noDescription")}
            </span>
          )}
        </DetailsRow>
      </dl>
    </div>
  );
}

type TransactionRoleNoteProps = {
  transaction: Transaction;
  account: Account;
  isAuthor: boolean;
};

// «Ваша роль: Редактор» і що з цією транзакцією можна зробити
function TransactionRoleNote({
  transaction,
  account,
  isAuthor,
}: TransactionRoleNoteProps) {
  const { t } = useTranslation();

  // у transaction.author немає email, тож без імені шукаємо автора серед учасників рахунку;
  // якщо його там немає, він вийшов з рахунку або видалив акаунт
  const author =
    transaction.author?.name ||
    [account.owner, ...account.members].find(
      ({ id }) => id === transaction.authorId,
    )?.email ||
    t("transactions.roleNote.formerMember");

  const text =
    account.role === "VIEWER"
      ? t("transactions.roleNote.viewer")
      : account.role === "EDITOR"
        ? isAuthor
          ? t("transactions.roleNote.editorOwn")
          : t("transactions.roleNote.editorOther", { author })
        : isAuthor
          ? t("transactions.roleNote.ownerOwn")
          : t("transactions.roleNote.ownerOther", { author });

  return (
    <InfoNote
      title={t("transactions.roleNote.title", {
        role: t(ACCOUNT_ROLE_LABEL_KEYS[account.role]),
      })}
    >
      {text}
    </InfoNote>
  );
}

type DetailsRowProps = {
  label: ReactNode;
  children: ReactNode;
  className?: string;
};

function DetailsRow({ label, children, className }: DetailsRowProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 border-b border-surface px-5 py-3.5 last:border-0",
        className,
      )}
    >
      <dt className="text-13 text-muted">{label}</dt>
      <dd className="text-14 text-ink">{children}</dd>
    </div>
  );
}

export { TransactionDetailsModal };
export type { TransactionDetailsModalProps };
