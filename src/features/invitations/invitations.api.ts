import type {
  AccountDetails,
  AccountRole,
  AccountType,
  Currency,
} from "@/features/accounts";
import { api, type ApiResponse } from "@/shared/api";

// власник — це Account.ownerId, тож запросити можна лише редактором чи читачем
export type InvitationRole = Exclude<AccountRole, "OWNER">;

// GET /invitations — запрошення на email поточного юзера; лише ще не прострочені
export type IncomingInvitation = {
  id: string;
  role: InvitationRole;
  expiresAt: string;
  createdAt: string;
  account: {
    id: string;
    name: string;
    type: AccountType;
    currency: Currency;
    icon: string | null;
    color: string | null;
    // прийняти запрошення до архівного рахунку не вийде: бекенд скасує його з ACCOUNT_ARCHIVED
    archived: boolean;
    owner: {
      id: string;
      // імʼя необовʼязкове
      name: string | null;
      email: string;
      avatarUrl: string | null;
    };
  };
};

// GET /invitations/sent — з усіх власних неархівних рахунків; лише ще не прострочені
export type SentInvitation = {
  id: string;
  // кого запросили; користувача з таким email може ще не існувати
  email: string;
  role: InvitationRole;
  expiresAt: string;
  createdAt: string;
  // account.id потрібен і для скасування
  account: {
    id: string;
    name: string;
    type: AccountType;
    currency: Currency;
    icon: string | null;
    color: string | null;
  };
};

// GET /accounts/:id/invitations — запрошення одного рахунку, лише для власника; лише ще не прострочені
export type AccountInvitation = {
  id: string;
  accountId: string;
  email: string;
  role: InvitationRole;
  expiresAt: string;
  createdAt: string;
};

export type CreateInvitationInput = {
  accountId: string;
  email: string;
  role: InvitationRole;
};

export type CancelInvitationInput = { accountId: string; id: string };

export const invitationsApi = {
  listForAccount: (accountId: string) =>
    api
      .get<ApiResponse<AccountInvitation[]>>(
        `/accounts/${accountId}/invitations`,
      )
      .then(({ data }) => data.data),

  // повторне запрошення того самого email оновлює роль і строк дії та надсилає лист ще раз;
  // createdAt при цьому лишається першим
  create: ({ accountId, ...input }: CreateInvitationInput) =>
    api
      .post<ApiResponse<AccountInvitation>>(
        `/accounts/${accountId}/invitations`,
        input,
      )
      .then(({ data }) => data.data),

  listIncoming: () =>
    api
      .get<ApiResponse<IncomingInvitation[]>>("/invitations")
      .then(({ data }) => data.data),

  // відповідає рахунком у формі GET /accounts/:id
  accept: (id: string) =>
    api
      .post<ApiResponse<AccountDetails>>(`/invitations/${id}/accept`)
      .then(({ data }) => data.data),

  // бекенд відповідає 204 без тіла
  decline: (id: string) =>
    api.post(`/invitations/${id}/decline`).then(() => undefined),

  listSent: () =>
    api
      .get<ApiResponse<SentInvitation[]>>("/invitations/sent")
      .then(({ data }) => data.data),

  // бекенд відповідає 204 без тіла
  cancel: ({ accountId, id }: CancelInvitationInput) =>
    api
      .delete(`/accounts/${accountId}/invitations/${id}`)
      .then(() => undefined),
};
