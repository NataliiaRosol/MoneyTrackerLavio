import {
  ACCOUNT_ROLE_LABEL_KEYS,
  getMemberRoleItems,
  type Account,
  type MemberRole,
} from "@/features/accounts";
import { useMe } from "@/features/auth";
import { getErrorMessage } from "@/shared/api";
import shareIcon from "@/shared/icons/share-account.png";
import {
  Badge,
  Button,
  Card,
  InitialAvatar,
  Loader,
  Select,
  Text,
} from "@/shared/ui";
import type { AccountMember } from "./members.api";
import {
  useAccountMembers,
  useRemoveMember,
  useUpdateMemberRole,
} from "./members.hooks";
import { useTranslation } from "react-i18next";

type AccountMembersCardProps = {
  account: Account;
  // відкрити запрошення; кнопку бачить лише власник
  onShare: () => void;
};

function AccountMembersCard({ account, onShare }: AccountMembersCardProps) {
  const { t } = useTranslation();
  const { data: members, error } = useAccountMembers(account.id);
  const { data: user } = useMe();

  // «3 учасники · власник рахунку керує ролями та запрошеннями»; поки список не завантажився — без числа
  const subtitle = [
    members && t("members.count", { count: members.length }),
    t("members.hint"),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-16 font-semibold text-ink">
            {t("members.title")}
          </h2>
          <Text size="xs" className="text-muted">
            {subtitle}
          </Text>
        </div>

        {account.isMine && (
          <Button
            variant="active"
            className="h-11 w-full sm:w-48"
            // до архівного рахунку бекенд не запрошує (ACCOUNT_ARCHIVED)
            disabled={account.archived}
            onClick={onShare}
          >
            <img src={shareIcon} alt="" aria-hidden />
            {t("members.share")}
          </Button>
        )}
      </div>

      {/* помилка — лише коли даних немає: невдалий фоновий перезапит лишає попередній список */}
      {members ? (
        <ul className="flex flex-col">
          {members.map((member) => (
            <MemberRow
              key={member.userId}
              accountId={account.id}
              member={member}
              isMe={member.userId === user?.id}
              canManage={account.isMine}
            />
          ))}
        </ul>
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

type MemberRowProps = {
  accountId: string;
  member: AccountMember;
  isMe: boolean;
  // поточний юзер — власник: змінює ролі й закриває доступ усім, крім себе
  canManage: boolean;
};

function MemberRow({ accountId, member, isMe, canManage }: MemberRowProps) {
  const { t } = useTranslation();
  const updateRole = useUpdateMemberRole();
  const remove = useRemoveMember();

  // поки роль зберігається, показуємо вже обрану, а не стару з кешу
  const role = updateRole.isPending ? updateRole.variables.role : member.role;
  // кнопки лишаються вимкненими, доки список не перезапитано
  const busy = updateRole.isPending || remove.isPending;
  const error = updateRole.error ?? remove.error;

  const onRoleChange = (value: MemberRole | null) => {
    if (!value || value === member.role) return;
    remove.reset();
    updateRole.mutate({ accountId, userId: member.userId, role: value });
  };

  const onRemove = () => {
    updateRole.reset();
    remove.mutate({ accountId, userId: member.userId });
  };

  return (
    <li className="flex flex-wrap items-center gap-3 border-t border-surface py-4 last:pb-0">
      {/* імʼя необовʼязкове: без нього головним рядком іде email */}
      <InitialAvatar name={member.name || member.email} />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Text size="sm" weight="medium" color="ink" className="truncate">
          {member.name || member.email}
          {isMe && (
            <span className="font-normal text-muted">
              {" "}
              ({t("members.you")})
            </span>
          )}
        </Text>
        {member.name && (
          <Text size="xs" className="truncate text-muted" title={member.email}>
            {member.email}
          </Text>
        )}
        {error && (
          <Text size="xs" color="rose">
            {getErrorMessage(error)}
          </Text>
        )}
      </div>

      {/* роль власника не змінити, а сам він вийти не може — лише видалити рахунок */}
      {canManage && role !== "OWNER" ? (
        // на телефоні роль і кнопка переносяться на окремий рядок на всю ширину
        <div className="flex w-full items-center gap-2 sm:w-auto sm:shrink-0">
          <Select
            size="sm"
            label={t("members.role")}
            items={getMemberRoleItems(t)}
            value={role}
            onValueChange={onRoleChange}
            disabled={busy}
            className="min-w-0 flex-1 sm:w-36 sm:flex-none"
          />
          <Button
            variant="cancel"
            className="h-9 w-auto px-3"
            disabled={busy}
            onClick={onRemove}
          >
            {t("members.removeAccess")}
          </Button>
        </div>
      ) : (
        <Badge variant="accent">
          {t(ACCOUNT_ROLE_LABEL_KEYS[member.role])}
        </Badge>
      )}
    </li>
  );
}

export { AccountMembersCard };
export type { AccountMembersCardProps };
