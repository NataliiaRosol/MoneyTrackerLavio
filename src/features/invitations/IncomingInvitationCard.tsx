import { ACCOUNT_ROLE_LABEL_KEYS } from "@/features/accounts";
import { useMe } from "@/features/auth";
import { useFormatters } from "@/lib/useFormatters";
import { getErrorMessage, type ErrorMessageOverrides } from "@/shared/api";
import {
  Badge,
  Button,
  Card,
  FieldError,
  InitialAvatar,
  Text,
} from "@/shared/ui";
import type { IncomingInvitation } from "./invitations.api";
import { useAcceptInvitation, useDeclineInvitation } from "./invitations.hooks";
import { useTranslation } from "react-i18next";

// errors.ACCOUNT_ARCHIVED — про транзакції, а тут бекенд ще й скасовує запрошення
const ERROR_OVERRIDES: ErrorMessageOverrides = {
  ACCOUNT_ARCHIVED: "invitations.errors.accountArchived",
};

type IncomingInvitationCardProps = {
  invitation: IncomingInvitation;
};

function IncomingInvitationCard({ invitation }: IncomingInvitationCardProps) {
  const { t } = useTranslation();
  const { formatShortDate } = useFormatters();
  const { data: user } = useMe();
  const accept = useAcceptInvitation();
  const decline = useDeclineInvitation();

  const { account } = invitation;
  const { owner } = account;
  // кнопки лишаються вимкненими, доки список не перезапитано й картка не зникла
  const busy = accept.isPending || decline.isPending;
  const error = accept.error ?? decline.error;

  // «Тарас (taras@lad.ua)», а без імені — лише email
  const inviter = owner.name ? `${owner.name} (${owner.email})` : owner.email;

  // «Надіслано 14.10.2026 · діє до 21.10.2026 · для maria@lad.ua»; дати — моменти часу, тож у локальному поясі
  const meta = [
    t("invitations.sentOn", {
      date: formatShortDate(new Date(invitation.createdAt)),
    }),
    t("invitations.validUntil", {
      date: formatShortDate(new Date(invitation.expiresAt)),
    }),
    // запрошення приходять на email поточного юзера
    user && t("invitations.incoming.forEmail", { email: user.email }),
  ]
    .filter(Boolean)
    .join(" · ");

  const onAccept = () => {
    decline.reset();
    accept.mutate(invitation.id);
  };

  const onDecline = () => {
    accept.reset();
    decline.mutate(invitation.id);
  };

  return (
    // на телефоні кнопки переносяться на окремий рядок на всю ширину
    <Card className="flex flex-wrap items-center gap-3 sm:gap-4">
      <InitialAvatar name={owner.name || owner.email} />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Text weight="semibold" color="ink" className="truncate">
          <span title={account.name}>{account.name}</span>{" "}
          <span className="font-normal text-muted">{account.currency}</span>
        </Text>
        <Text size="sm" color="ink" className="truncate" title={inviter}>
          {t("invitations.incoming.invitedBy", { inviter })}
        </Text>
        <Text size="xs" className="text-muted">
          {meta}
        </Text>
        {account.archived && (
          <Text size="xs" color="rose">
            {t("invitations.incoming.archived")}
          </Text>
        )}
        {error && (
          <FieldError
            errors={[{ message: getErrorMessage(error, ERROR_OVERRIDES) }]}
          />
        )}
      </div>

      <Badge variant="accent">
        {t(ACCOUNT_ROLE_LABEL_KEYS[invitation.role])}
      </Badge>

      {/* демо-юзеру бекенд не дає відповідати на запрошення */}
      {!user?.isDemo && (
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
          <Button
            variant="active"
            className="h-9 sm:w-28"
            disabled={busy || account.archived}
            onClick={onAccept}
          >
            {t("invitations.incoming.accept")}
          </Button>
          <Button className="h-9 sm:w-28" disabled={busy} onClick={onDecline}>
            {t("invitations.incoming.decline")}
          </Button>
        </div>
      )}
    </Card>
  );
}

export { IncomingInvitationCard };
export type { IncomingInvitationCardProps };
