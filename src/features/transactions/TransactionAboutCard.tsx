import { PenLine, Tags, Wallet, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";
import {
  ACCOUNT_ROLE_LABEL_KEYS,
  getOwnerName,
  useTotalBalance,
  type Account,
} from "@/features/accounts";
import type { CategoryType } from "@/features/categories";
import { useFormatters } from "@/lib/useFormatters";
import { Badge, Card } from "@/shared/ui";
import {
  parseAmountInput,
  type TransactionFormInput,
} from "./transactionForm.model";
import type { Transaction } from "./transactions.api";
import type { ParseKeys } from "i18next";
import { Trans, useTranslation } from "react-i18next";

const SHARED_BALANCE_KEYS: Record<CategoryType, ParseKeys> = {
  EXPENSE: "transactions.about.balance.shared.EXPENSE",
  INCOME: "transactions.about.balance.shared.INCOME",
};

const OWN_BALANCE_KEYS: Record<CategoryType, ParseKeys> = {
  EXPENSE: "transactions.about.balance.own.EXPENSE",
  INCOME: "transactions.about.balance.own.INCOME",
};

// транзакція до змін і рахунок, на якому вона зараз
type OriginalTransaction = {
  transaction: Transaction;
  account: Account;
};

type TransactionAboutCardProps = {
  // обраний у формі рахунок; undefined — ще не обрано або рахунків немає
  account: Account | undefined;
  // лише при редагуванні: баланс рахунку вже містить цю транзакцію
  original?: OriginalTransaction;
};

// Пояснення до транзакції: хто зможе її змінювати, звідки категорії і як вона вплине на баланс.
// Рендериться всередині <Form> з useTransactionForm і стежить за введеними типом і сумою
function TransactionAboutCard({
  account,
  original,
}: TransactionAboutCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-16 font-semibold text-ink">
          {t("transactions.about.title")}
        </h2>
        {account && (
          <Badge variant="accent">
            {t(ACCOUNT_ROLE_LABEL_KEYS[account.role])}
          </Badge>
        )}
      </div>

      {account ? (
        <ul className="flex flex-col gap-4">
          <AboutItem icon={PenLine}>
            {account.role === "EDITOR"
              ? original
                ? t("transactions.about.permissions.editorAuthor")
                : t("transactions.about.permissions.editor")
              : account.isShared
                ? t("transactions.about.permissions.ownerShared")
                : t("transactions.about.permissions.ownerPersonal")}
          </AboutItem>

          <AboutItem icon={Tags}>
            <CategoriesText account={account} />
          </AboutItem>

          <AboutItem icon={Wallet}>
            <BalanceText account={account} original={original} />
          </AboutItem>
        </ul>
      ) : (
        <p className="text-13 text-muted">
          {t("transactions.about.noAccount")}
        </p>
      )}
    </Card>
  );
}

function CategoriesText({ account }: { account: Account }) {
  const { t } = useTranslation();

  if (!account.isMine) {
    return t("transactions.about.categories.shared", {
      account: account.name,
      owner: getOwnerName(account),
    });
  }
  if (account.isShared) {
    return t("transactions.about.categories.ownShared", {
      account: account.name,
    });
  }
  return (
    <Trans
      i18nKey="transactions.about.categories.own"
      values={{ account: account.name }}
      components={{ link: <Link to="/categories" className="text-primary" /> }}
    />
  );
}

// дохід додається до балансу, витрата віднімається
const signOf = (type: CategoryType) => (type === "INCOME" ? 1 : -1);

type BalanceTextProps = {
  account: Account;
  original: OriginalTransaction | undefined;
};

function BalanceText({ account, original }: BalanceTextProps) {
  const { t } = useTranslation();
  const { formatMoney } = useFormatters();
  const { control } = useFormContext<TransactionFormInput>();
  const [type, amountInput] = useWatch({ control, name: ["type", "amount"] });
  // власний баланс — лише для чужого рахунку: показуємо, що він не зміниться
  const { data: total } = useTotalBalance();

  const amount = parseAmountInput(amountInput);
  const money = (value: string | number) =>
    formatMoney(value, account.currency);

  // спільний рахунок — гроші власника, у власний баланс редактора він не входить
  if (!account.isMine) {
    return [
      amount
        ? t(SHARED_BALANCE_KEYS[type], { amount: money(amount) })
        : t("transactions.about.balance.shared.empty"),
      total
        ? t("transactions.about.balance.ownTotalStays", {
            total: formatMoney(total.total, total.currency),
          })
        : t("transactions.about.balance.ownTotalUnchanged"),
    ].join(" ");
  }

  const totalNote = (inTotal: boolean) =>
    inTotal
      ? t("transactions.about.balance.inTotal")
      : t("transactions.about.balance.notInTotal");

  if (!amount) {
    return [
      t("transactions.about.balance.own.empty", {
        balance: money(account.balance),
      }),
      totalNote(account.includeInTotal),
    ].join(" ");
  }

  const change = signOf(type) * Number(amount);
  if (!original) {
    return [
      t(OWN_BALANCE_KEYS[type], {
        amount: money(amount),
        balance: money(account.balance),
        next: money(Number(account.balance) + change),
      }),
      totalNote(account.includeInTotal),
    ].join(" ");
  }

  // при редагуванні стара сума вже в балансі рахунку, на якому транзакція зараз
  const { transaction, account: from } = original;
  const previous =
    signOf(transaction.category.type) * Number(transaction.amount);

  if (from.id !== account.id) {
    return [
      t("transactions.about.balance.edit.moved", {
        from: from.name,
        to: account.name,
        fromNext: formatMoney(Number(from.balance) - previous, from.currency),
        next: money(Number(account.balance) + change),
      }),
      totalNote(from.includeInTotal || account.includeInTotal),
    ].join(" ");
  }

  if (change === previous) {
    return t("transactions.about.balance.edit.unchanged", {
      balance: money(account.balance),
    });
  }

  return [
    t("transactions.about.balance.edit.changed", {
      balance: money(account.balance),
      next: money(Number(account.balance) - previous + change),
    }),
    totalNote(account.includeInTotal),
  ].join(" ");
}

type AboutItemProps = {
  icon: LucideIcon;
  children: ReactNode;
};

function AboutItem({ icon: Icon, children }: AboutItemProps) {
  return (
    <li className="flex gap-3 border-t border-surface pt-4">
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
      <p className="text-13 text-ink">{children}</p>
    </li>
  );
}

export { TransactionAboutCard };
export type { TransactionAboutCardProps };
