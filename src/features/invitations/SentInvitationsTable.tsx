import { ACCOUNT_ROLE_LABEL_KEYS } from "@/features/accounts";
import { useFormatters } from "@/lib/useFormatters";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/shared/api";
import { Badge, Button, InitialAvatar, Text } from "@/shared/ui";
import type { SentInvitation } from "./invitations.api";
import { useCancelInvitation } from "./invitations.hooks";
import { useTranslation } from "react-i18next";

type SentInvitationsTableProps = {
  invitations: SentInvitation[];
  className?: string;
};

const headCellClassName =
  "px-6 py-3 text-12 font-medium whitespace-nowrap text-muted";
const cellClassName = "px-6 py-3 text-14";

function SentInvitationsTable({
  invitations,
  className,
}: SentInvitationsTableProps) {
  const { t } = useTranslation();
  return (
    <table className={cn("w-full border-collapse text-left", className)}>
      <thead>
        <tr className="border-b border-surface">
          <th scope="col" className={headCellClassName}>
            {t("invitations.sent.recipient")}
          </th>
          <th scope="col" className={headCellClassName}>
            {t("invitations.sent.account")}
          </th>
          <th scope="col" className={headCellClassName}>
            {t("invitations.sent.role")}
          </th>
          <th scope="col" className={headCellClassName}>
            {t("invitations.sent.sentAt")}
          </th>
          <th scope="col" className={cn(headCellClassName, "text-right")}>
            {t("invitations.sent.action")}
          </th>
        </tr>
      </thead>
      <tbody>
        {invitations.map((invitation) => (
          <SentInvitationRow key={invitation.id} invitation={invitation} />
        ))}
      </tbody>
    </table>
  );
}

function SentInvitationRow({ invitation }: { invitation: SentInvitation }) {
  // хуки саме в рядку: таблиця при зміні мови рядків не перерендерює
  const { t } = useTranslation();
  const { formatShortDate } = useFormatters();
  const cancel = useCancelInvitation();
  const { account, email } = invitation;

  return (
    <tr className="border-b border-surface last:border-0">
      <td className={cellClassName}>
        <div className="flex items-center gap-3">
          <InitialAvatar name={email} className="size-8 text-14" />
          <span
            className="max-w-64 truncate font-medium text-ink"
            title={email}
          >
            {email}
          </span>
        </div>
      </td>

      <td className={cellClassName}>
        <p className="max-w-48 truncate text-ink" title={account.name}>
          {account.name} <span className="text-muted">{account.currency}</span>
        </p>
      </td>

      <td className={cellClassName}>
        <Badge variant="accent">
          {t(ACCOUNT_ROLE_LABEL_KEYS[invitation.role])}
        </Badge>
      </td>

      <td className={cn(cellClassName, "whitespace-nowrap")}>
        {/* createdAt — момент часу, тож у локальному поясі */}
        <p className="text-ink tabular-nums">
          {formatShortDate(new Date(invitation.createdAt))}
        </p>
        {/* бекенд віддає лише запрошення, на які ще не відповіли і які не прострочені */}
        <Text size="xs" className="text-muted">
          {t("invitations.sent.pending")}
        </Text>
      </td>

      <td className={cn(cellClassName, "text-right")}>
        <Button
          variant="cancel"
          className="h-8 w-auto px-3"
          disabled={cancel.isPending}
          onClick={() =>
            cancel.mutate({ accountId: account.id, id: invitation.id })
          }
        >
          {t("invitations.sent.cancel")}
        </Button>
        {cancel.error && (
          <Text size="xs" color="rose" className="mt-1">
            {getErrorMessage(cancel.error)}
          </Text>
        )}
      </td>
    </tr>
  );
}

export { SentInvitationsTable };
export type { SentInvitationsTableProps };
