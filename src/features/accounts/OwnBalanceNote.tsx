import { useExchangeRates } from "@/features/rates";
import { useFormatters } from "@/lib/useFormatters";
import { InfoNote } from "@/shared/ui";
import { useTotalBalance } from "./accounts.hooks";
import { useTranslation } from "react-i18next";

function OwnBalanceNote() {
  const { t } = useTranslation();
  const { formatMoney, formatRates } = useFormatters();
  const { data, isError } = useTotalBalance();
  const { data: rates } = useExchangeRates();

  // 503 — бекенд не дістав курсів НБУ і не має збережених
  const total = data
    ? formatMoney(data.total, data.currency)
    : isError
      ? t("accounts.ownBalance.unavailable")
      : "…";

  return (
    <InfoNote title={t("accounts.ownBalance.title", { total })}>
      <span className="block">
        {t("accounts.ownBalance.description")}{" "}
        {rates && formatRates(rates.rates)}
      </span>
    </InfoNote>
  );
}

export { OwnBalanceNote };
