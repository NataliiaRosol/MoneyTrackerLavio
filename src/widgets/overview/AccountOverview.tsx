import type { AccountDetails } from "@/features/accounts";
import { useFormatters } from "@/lib/useFormatters";
import arrowIcon from "@/shared/icons/arrow.png";
import walletIcon from "@/shared/icons/wallet.png";
import { StatCard } from "./StatCard";
import { useTranslation } from "react-i18next";

type AccountOverviewProps = {
  account: AccountDetails;
};

// баланс і обороти одного рахунку, усе у валюті рахунку
function AccountOverview({ account }: AccountOverviewProps) {
  const { t } = useTranslation();
  const { formatMoney, formatMonth } = useFormatters();
  const month = formatMonth(new Date());
  const money = (amount: string) => formatMoney(amount, account.currency);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard
        accent
        title={t("overview.currentBalance")}
        icon={<img src={walletIcon} alt="" />}
        amount={money(account.balance)}
        caption={t("overview.initialBalance", {
          amount: money(account.initialBalance),
        })}
      />
      <StatCard
        title={t("overview.expensesIn", { month })}
        // та сама стрілка, що й у доходів, розвернута в правий верхній кут
        icon={<img src={arrowIcon} alt="" className="rotate-180" />}
        amount={money(account.monthExpense)}
        caption={t("overview.sinceMonthStart")}
      />
      <StatCard
        title={t("overview.incomeIn", { month })}
        icon={<img src={arrowIcon} alt="" />}
        amount={money(account.monthIncome)}
        caption={t("overview.sinceMonthStart")}
      />
    </div>
  );
}

export { AccountOverview };
export type { AccountOverviewProps };
