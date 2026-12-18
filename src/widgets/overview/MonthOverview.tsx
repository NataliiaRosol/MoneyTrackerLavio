import { useTranslation } from "react-i18next";
import { useTotalBalance } from "@/features/accounts";
import { useMe } from "@/features/auth";
import { useExchangeRates } from "@/features/rates";
import { useFormatters } from "@/lib/useFormatters";
import arrowIcon from "@/shared/icons/arrow.png";
import walletIcon from "@/shared/icons/wallet.png";
import { Badge, Text } from "@/shared/ui";
import { StatCard } from "./StatCard";

function MonthOverview() {
  const { t } = useTranslation();
  const { formatMoney, formatMonthYear, formatRates } = useFormatters();
  const { data, isError } = useTotalBalance();
  const { data: me } = useMe();
  const { data: rates, isError: isRatesError } = useExchangeRates();

  const placeholder = isError ? "—" : "…";
  const money = (amount: string | undefined) =>
    data && amount !== undefined
      ? formatMoney(amount, data.currency)
      : placeholder;

  // базова валюта — з профілю, курси — з /rates: рядок не залежить від того, чи порахувався баланс,
  // і курси видно, навіть коли всі рахунки в базовій валюті
  const ratesPart = rates
    ? formatRates(rates.rates)
    : isRatesError
      ? t("overview.ratesUnavailable")
      : "…";
  const ratesText = me
    ? t("overview.baseCurrency", {
        currency: me.baseCurrency,
        rates: ratesPart,
      })
    : "…";

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Badge variant="accent" className="px-2 py-1">
          {formatMonthYear(new Date())}
        </Badge>
        <Text size="xs" className="min-w-0 text-muted">
          {ratesText}
        </Text>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          accent
          title={t("overview.ownBalance")}
          icon={<img src={walletIcon} alt="" />}
          amount={money(data?.total)}
          // для 0 i18next бере ключ ownAccountsCount_zero
          caption={
            data
              ? t("overview.ownAccountsCount", { count: data.accountsCount })
              : placeholder
          }
        />
        <StatCard
          title={t("overview.income")}
          icon={<img src={arrowIcon} alt="" />}
          amount={money(data?.monthIncome)}
          caption={t("overview.inBaseCurrency")}
        />
        <StatCard
          title={t("overview.expenses")}
          // та сама стрілка, розвернута в правий верхній кут
          icon={<img src={arrowIcon} alt="" className="rotate-180" />}
          amount={money(data?.monthExpense)}
          caption={t("overview.inBaseCurrency")}
        />
      </div>
    </section>
  );
}

export { MonthOverview };
