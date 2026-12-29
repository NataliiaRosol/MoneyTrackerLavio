import { LogOut } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AccountSettingsCard,
  DeleteAccountCard,
  useAccount,
  type AccountDetails,
} from "@/features/accounts";
import {
  AccountInvitationsCard,
  InviteMemberModal,
} from "@/features/invitations";
import { AccountMembersCard, LeaveAccountModal } from "@/features/members";
import { useMe } from "@/features/auth";
import { cn } from "@/lib/utils";
import { getApiErrorCode } from "@/shared/api";
import {
  Button,
  buttonVariants,
  ErrorState,
  InfoNote,
  Loader,
  PageHeader,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shared/ui";
import { useBreadcrumb } from "@/widgets/header";
import { AccountOverview } from "@/widgets/overview";
import {
  EMPTY_TRANSACTION_FILTERS,
  hasActiveFilters,
  TransactionFilters,
  TransactionsList,
  useTransactionFilterParams,
  type TransactionFiltersValue,
} from "@/widgets/transactions";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";

// «Мій рахунок · UAH · в архіві»
function getSubtitle(account: AccountDetails, t: TFunction): string {
  return [
    account.isMine ? t("accounts.details.mine") : t("accounts.details.shared"),
    account.currency,
    account.archived && t("accounts.details.archived"),
  ]
    .filter(Boolean)
    .join(" · ");
}

function AccountDetailsPage() {
  // маршрут /accounts/:accountId, тож параметр є завжди
  const { accountId } = useParams<"accountId">();

  // перехід на інший рахунок — нова сторінка: фільтри й вкладка не переносяться з попереднього
  return <AccountDetailsView key={accountId} accountId={accountId!} />;
}

function AccountDetailsView({ accountId }: { accountId: string }) {
  const { t } = useTranslation();
  const {
    data: account,
    isPending,
    error,
    refetch,
    isFetching,
  } = useAccount(accountId);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const navigate = useNavigate();
  useBreadcrumb(account?.name);

  return (
    <div>
      <div className="mx-(--page-gutter) mt-(--page-y)">
        <Link
          to="/accounts"
          className={cn(buttonVariants({ variant: "link" }))}
        >
          {t("accounts.details.allAccounts")}
        </Link>
      </div>

      {isPending ? (
        <Loader />
      ) : error ? (
        <AccountError error={error} onRetry={refetch} retrying={isFetching} />
      ) : (
        <>
          <PageHeader
            className="mt-4"
            title={account.name}
            subtitle={getSubtitle(account, t)}
            // власник вийти не може, лише видалити рахунок
            actions={
              !account.isMine && (
                <Button
                  className="h-11 w-full sm:w-48"
                  onClick={() => setLeaveOpen(true)}
                >
                  <LogOut aria-hidden className="size-4" />
                  {t("members.leave.button")}
                </Button>
              )
            }
            // читач лише переглядає; додають власник і редактор, але не в архівний рахунок
            actionText={
              account.role !== "VIEWER"
                ? t("accounts.details.addTransaction")
                : undefined
            }
            onAction={() =>
              navigate(`/transactions/new?accountId=${account.id}`)
            }
            actionDisabled={account.archived}
          />

          <Tabs
            defaultValue="transactions"
            className="mx-(--page-gutter) mb-(--page-y) gap-7.5"
          >
            <TabsList className="border-b border-surface">
              <TabsTrigger value="transactions">
                {t("accounts.details.tabTransactions")}
              </TabsTrigger>
              <TabsTrigger value="access">
                {t("accounts.details.tabAccess")}
              </TabsTrigger>
              {/* змінити чи видалити рахунок може лише власник: учаснику бекенд відповідає 403 */}
              {account.isMine && (
                <TabsTrigger value="settings">
                  {t("accounts.details.tabSettings")}
                </TabsTrigger>
              )}
            </TabsList>

            {/* не розмонтовуємо, щоб сортування й сторінка таблиці не скидалися при перемиканні вкладок */}
            <TabsContent value="transactions" keepMounted>
              <AccountTransactions account={account} />
            </TabsContent>

            <TabsContent value="access">
              <AccountAccess account={account} />
            </TabsContent>

            {account.isMine && (
              <TabsContent value="settings">
                <div className="flex flex-col gap-5">
                  <AccountSettingsCard account={account} />
                  <DeleteAccountCard
                    account={account}
                    onDeleted={() => navigate("/accounts", { replace: true })}
                  />
                </div>
              </TabsContent>
            )}
          </Tabs>

          {!account.isMine && (
            <LeaveAccountModal
              account={account}
              open={leaveOpen}
              onOpenChange={setLeaveOpen}
              onLeft={() => navigate("/accounts", { replace: true })}
            />
          )}
        </>
      )}
    </div>
  );
}

function AccountTransactions({ account }: { account: AccountDetails }) {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<TransactionFiltersValue>(
    EMPTY_TRANSACTION_FILTERS,
  );
  const params = useTransactionFilterParams(filters);

  return (
    <div className="flex flex-col gap-7.5">
      {account.archived && (
        <InfoNote>{t("accounts.details.archivedNote")}</InfoNote>
      )}

      <AccountOverview account={account} />

      <TransactionFilters
        variant="account"
        accountId={account.id}
        value={filters}
        onChange={setFilters}
      />

      <TransactionsList
        filters={{ ...params, accountIds: [account.id] }}
        hasActiveFilters={hasActiveFilters(filters)}
        onResetFilters={() => setFilters(EMPTY_TRANSACTION_FILTERS)}
        emptyDescription={t("accounts.details.emptyDescription")}
      />
    </div>
  );
}

function AccountAccess({ account }: { account: AccountDetails }) {
  const { t } = useTranslation();
  const [inviteOpen, setInviteOpen] = useState(false);
  const { data: user } = useMe();
  // запрошеннями керує лише власник, а демо-юзер не запрошує взагалі: бекенд відповідає 403
  const canInvite = account.isMine && !user?.isDemo;

  return (
    <div className="flex flex-col gap-5">
      <AccountMembersCard
        account={account}
        onShare={canInvite ? () => setInviteOpen(true) : undefined}
      />

      {canInvite && <AccountInvitationsCard account={account} />}

      <InfoNote>{t("accounts.details.accessNote")}</InfoNote>

      {canInvite && (
        <InviteMemberModal
          accountId={account.id}
          open={inviteOpen}
          onOpenChange={setInviteOpen}
        />
      )}
    </div>
  );
}

type AccountErrorProps = {
  error: Error;
  onRetry: () => void;
  retrying: boolean;
};

function AccountError({ error, onRetry, retrying }: AccountErrorProps) {
  const { t } = useTranslation();
  const className = "mx-(--page-gutter) mt-4 mb-(--page-y)";

  // 404 — і для видаленого, і для чужого рахунку: бекенд їх не розрізняє; повтор тут не допоможе
  if (getApiErrorCode(error) === "ACCOUNT_NOT_FOUND") {
    return (
      <ErrorState
        className={className}
        title={t("accounts.details.notFoundTitle")}
        description={t("accounts.details.notFoundDescription")}
      />
    );
  }

  return (
    <ErrorState
      className={className}
      title={t("accounts.details.loadFailed")}
      error={error}
      onRetry={onRetry}
      retrying={retrying}
    />
  );
}

export default AccountDetailsPage;
