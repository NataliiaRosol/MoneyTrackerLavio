import { ACCOUNT_ROLE_LABEL_KEYS, type Account } from "@/features/accounts";
import { useFormatters } from "@/lib/useFormatters";
import { getErrorMessage } from "@/shared/api";
import { Badge, Button, Card, InitialAvatar, Loader, Text } from "@/shared/ui";
import type { AccountInvitation } from "./invitations.api";
import { INVITE_ERROR_OVERRIDES } from "./invitations.constants";
import {
  useAccountInvitations,
  useCancelInvitation,
  useCreateInvitation,
} from "./invitations.hooks";
import { useTranslation } from "react-i18next";

type AccountInvitationsCardProps = {
  // лише власний рахунок: учаснику бекенд відповідає 403
  account: Account;
};

function AccountInvitationsCard({ account }: AccountInvitationsCardProps) {
  const { t } = useTranslation();
  const { data: invitations, error } = useAccountInvitations(account.id);

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-16 font-semibold text-ink">
          {t("invitations.account.title")}
        </h2>
        {!!invitations?.length && (
          <Badge>
            {t("invitations.account.pendingCount", {
              count: invitations.length,
            })}
          </Badge>
        )}
      </div>

      {/* помилка — лише коли даних немає: невдалий фоновий перезапит лишає попередній список */}
      {invitations?.length ? (
        <ul className="flex flex-col">
          {invitations.map((invitation) => (
            <InvitationRow
              key={invitation.id}
              invitation={invitation}
              archived={account.archived}
            />
          ))}
        </ul>
      ) : invitations ? (
        <Text size="xs" className="text-muted">
          {t("invitations.account.empty")}
        </Text>
      ) : error ? (
        <Text size="xs" color="rose">
          {getErrorMessage(error)}
        </Text>
      ) : (
        <Loader />
      )}
    </Card>
  );
}

type InvitationRowProps = {
  invitation: AccountInvitation;
  // до архівного рахунку бекенд не запрошує, тож і повторно не надішле
  archived: boolean;
};

function InvitationRow({ invitation, archived }: InvitationRowProps) {
  const { t } = useTranslation();
  const { formatShortDate } = useFormatters();
  const resend = useCreateInvitation();
  const cancel = useCancelInvitation();
  const { accountId, email, role } = invitation;

  // кнопки лишаються вимкненими, доки список не перезапитано
  const busy = resend.isPending || cancel.isPending;
  const error = resend.error ?? cancel.error;

  // «Надіслано 12.10.2026 · діє до 19.10.2026»; дати — моменти часу, тож у локальному поясі
  const meta = [
    t("invitations.sentOn", {
      date: formatShortDate(new Date(invitation.createdAt)),
    }),
    t("invitations.validUntil", {
      date: formatShortDate(new Date(invitation.expiresAt)),
    }),
  ].join(" · ");

  // те саме запрошення ще раз: бекенд продовжує строк дії й знову надсилає лист
  const onResend = () => {
    cancel.reset();
    resend.mutate({ accountId, email, role });
  };

  const onCancel = () => {
    resend.reset();
    cancel.mutate({ accountId, id: invitation.id });
  };

  return (
    <li className="flex flex-wrap items-center gap-3 border-t border-surface py-4 last:pb-0">
      <InitialAvatar name={email} />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Text
          size="sm"
          weight="medium"
          color="ink"
          className="truncate"
          title={email}
        >
          {email}
        </Text>
        <Text size="xs" className="text-muted">
          {meta}
        </Text>
        {error ? (
          <Text size="xs" color="rose">
            {getErrorMessage(error, INVITE_ERROR_OVERRIDES)}
          </Text>
        ) : (
          resend.isSuccess && (
            <Text role="status" size="xs" color="teal">
              {t("invitations.account.resent")}
            </Text>
          )
        )}
      </div>

      <Badge variant="accent">{t(ACCOUNT_ROLE_LABEL_KEYS[role])}</Badge>

      {/* на телефоні кнопки переносяться на окремий рядок на всю ширину */}
      <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
        <Button
          className="h-9 sm:w-auto sm:px-3"
          disabled={busy || archived}
          onClick={onResend}
        >
          {t("invitations.account.resend")}
        </Button>
        <Button
          variant="cancel"
          className="h-9 sm:w-auto sm:px-3"
          disabled={busy}
          onClick={onCancel}
        >
          {t("common.cancel")}
        </Button>
      </div>
    </li>
  );
}

export { AccountInvitationsCard };
export type { AccountInvitationsCardProps };
