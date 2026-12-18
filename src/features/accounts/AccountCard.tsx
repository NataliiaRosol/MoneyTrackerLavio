import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useFormatters } from "@/lib/useFormatters";
import { cn } from "@/lib/utils";
import { Badge, Card, Text } from "@/shared/ui";
import type { Account } from "./accounts.api";
import { ACCOUNT_ROLE_LABEL_KEYS, getOwnerName } from "./accounts.constants";
import { AccountIcon } from "./AccountIcon";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";

type AccountCardProps = {
  account: Account;
};

// «UAH · власник: Оля» для чужого, «UAH · спільний · 2 учасники» для свого, яким поділилися
function getMeta(account: Account, t: TFunction): string {
  return [
    account.currency,
    !account.isMine &&
      t("accounts.card.owner", { owner: getOwnerName(account) }),
    account.isMine &&
      account.isShared &&
      t("accounts.card.shared", { count: account.members.length }),
  ]
    .filter(Boolean)
    .join(" · ");
}

function AccountCard({ account }: AccountCardProps) {
  const { t } = useTranslation();
  const { formatMoney } = useFormatters();
  const meta = getMeta(account, t);

  return (
    <Link
      to={`/accounts/${account.id}`}
      className="group block h-full rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="flex h-full flex-col gap-4 transition-colors group-hover:border-lavender">
        <div className="flex items-start justify-between gap-3">
          <AccountIcon
            type={account.type}
            icon={account.icon}
            color={account.color}
          />
          {/* у своєму рахунку — акцентний «Власник», у чужому — роль, яку дав власник */}
          <Badge variant={account.isMine ? "accent" : "default"}>
            {t(ACCOUNT_ROLE_LABEL_KEYS[account.role])}
          </Badge>
        </div>

        <div className="flex min-w-0 flex-col gap-0.5">
          <Text
            weight="semibold"
            color="ink"
            className="truncate"
            title={account.name}
          >
            {account.name}
          </Text>
          <Text size="xs" className="truncate text-muted" title={meta}>
            {meta}
          </Text>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3">
          <Text
            weight="semibold"
            className={cn(
              "text-22 tabular-nums",
              Number(account.balance) < 0 ? "text-rose" : "text-ink",
            )}
          >
            {formatMoney(account.balance, account.currency)}
          </Text>
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-lilac text-primary"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </Card>
    </Link>
  );
}

export { AccountCard };
export type { AccountCardProps };
