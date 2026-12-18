import { Fragment } from "react";
import type { ParseKeys } from "i18next";
import { cn } from "@/lib/utils";
import { ACCOUNT_ROLES, type AccountRole } from "./accounts.api";
import { ACCOUNT_ROLE_LABEL_KEYS } from "./accounts.constants";
import { useTranslation } from "react-i18next";

// що може кожна роль; назва ролі — з тих самих ключів, що й у бейджах
const ROLE_HINT_KEYS: Record<AccountRole, ParseKeys> = {
  OWNER: "accounts.roleHints.OWNER",
  EDITOR: "accounts.roleHints.EDITOR",
  VIEWER: "accounts.roleHints.VIEWER",
};

type AccountRolesNoteProps = {
  className?: string;
};

// «Власник керує рахунком · Редактор додає та змінює свої записи · Читач читає й коментує»
function AccountRolesNote({ className }: AccountRolesNoteProps) {
  const { t } = useTranslation();
  return (
    <p className={cn("text-12 text-muted", className)}>
      {ACCOUNT_ROLES.map((role, index) => (
        <Fragment key={role}>
          {index > 0 && " · "}
          <span className="font-medium text-ink">
            {t(ACCOUNT_ROLE_LABEL_KEYS[role])}
          </span>{" "}
          {t(ROLE_HINT_KEYS[role])}
        </Fragment>
      ))}
    </p>
  );
}

export { AccountRolesNote };
export type { AccountRolesNoteProps };
