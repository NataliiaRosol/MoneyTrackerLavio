import type { ErrorMessageOverrides } from "@/shared/api";

// для запрошення й повторного надсилання: errors.ACCOUNT_ARCHIVED — про транзакції
export const INVITE_ERROR_OVERRIDES: ErrorMessageOverrides = {
  ACCOUNT_ARCHIVED: "invitations.errors.inviteToArchived",
};
