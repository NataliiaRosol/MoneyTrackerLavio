import type { AccountRole, MemberRole } from "@/features/accounts";
import { api, type ApiResponse } from "@/shared/api";

// GET /accounts/:id/members — власник і учасники в одному форматі; власник завжди перший,
// далі учасники в порядку приєднання. Список бачить кожен, хто має доступ, зокрема VIEWER
export type AccountMember = {
  userId: string;
  // імʼя необовʼязкове
  name: string | null;
  email: string;
  avatarUrl: string | null;
  role: AccountRole;
  // для OWNER — коли створено рахунок
  joinedAt: string;
};

export type UpdateMemberRoleInput = {
  accountId: string;
  userId: string;
  role: MemberRole;
};

export type RemoveMemberInput = { accountId: string; userId: string };

export const membersApi = {
  list: (accountId: string) =>
    api
      .get<ApiResponse<AccountMember[]>>(`/accounts/${accountId}/members`)
      .then(({ data }) => data.data),

  // лише для власника; роль власника змінити не можна (OWNER_ROLE_LOCKED)
  updateRole: ({ accountId, userId, role }: UpdateMemberRoleInput) =>
    api
      .patch<ApiResponse<AccountMember>>(
        `/accounts/${accountId}/members/${userId}`,
        { role },
      )
      .then(({ data }) => data.data),

  // власник видаляє будь-кого, учасник — лише себе; бекенд відповідає 204 без тіла
  remove: ({ accountId, userId }: RemoveMemberInput) =>
    api
      .delete(`/accounts/${accountId}/members/${userId}`)
      .then(() => undefined),
};
