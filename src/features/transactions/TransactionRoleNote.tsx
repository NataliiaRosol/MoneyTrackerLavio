import { ACCOUNT_ROLE_LABEL_KEYS, type Account } from "@/features/accounts";
import { InfoNote } from "@/shared/ui";
import type { ParseKeys } from "i18next";
import { useTranslation } from "react-i18next";

type TransactionRoleNoteProps = {
  // рахунок транзакції зі списку рахунків: у самій транзакції ролі юзера немає
  account: Account;
  isAuthor: boolean;
  className?: string;
};

// ті самі правила, що на бекенді: власник змінює будь-яку транзакцію рахунку, EDITOR — лише свою, VIEWER — жодної
function getTextKey(account: Account, isAuthor: boolean): ParseKeys {
  if (account.role === "OWNER") return "transactions.roleNote.owner";
  if (account.role === "VIEWER") return "transactions.roleNote.viewer";
  return isAuthor
    ? "transactions.roleNote.editorOwn"
    : "transactions.roleNote.editorOther";
}

// «Ваша роль: Власник» і що можна робити з транзакцією та коментарями до неї
function TransactionRoleNote({
  account,
  isAuthor,
  className,
}: TransactionRoleNoteProps) {
  const { t } = useTranslation();

  return (
    <InfoNote
      title={t("transactions.roleNote.title", {
        role: t(ACCOUNT_ROLE_LABEL_KEYS[account.role]),
      })}
      className={className}
    >
      {t(getTextKey(account, isAuthor))}
    </InfoNote>
  );
}

export { TransactionRoleNote };
export type { TransactionRoleNoteProps };
