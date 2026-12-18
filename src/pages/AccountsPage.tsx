import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AccountsSection,
  CreateAccountModal,
  OwnBalanceNote,
  useAccounts,
} from "@/features/accounts";
import { ErrorState, Loader, PageHeader } from "@/shared/ui";
import { Trans, useTranslation } from "react-i18next";

function AccountsPage() {
  const { t } = useTranslation();
  const { data: accounts, error, refetch, isFetching } = useAccounts();
  const [createOpen, setCreateOpen] = useState(false);
  // спільні зі мною — окремо: вони не входять у власний баланс над списком
  const mine = accounts?.filter((account) => account.isMine);
  const shared = accounts?.filter((account) => !account.isMine);

  return (
    <div>
      <PageHeader
        title={t("accounts.page.title")}
        subtitle={t("accounts.page.subtitle")}
        actionText={t("accounts.page.create")}
        onAction={() => setCreateOpen(true)}
      />

      <div className="mx-(--page-gutter) mb-(--page-y) flex flex-col gap-7.5">
        <OwnBalanceNote />

        {/* помилка — лише коли даних немає: невдалий фоновий перезапит лишає попередній список */}
        {!accounts ? (
          error ? (
            <ErrorState
              title={t("accounts.loadFailed")}
              error={error}
              onRetry={refetch}
              retrying={isFetching}
            />
          ) : (
            <Loader />
          )
        ) : (
          <>
            <AccountsSection
              title={t("accounts.page.mine")}
              accounts={mine}
              emptyText={t("accounts.page.empty")}
            />
            <AccountsSection
              title={t("accounts.page.shared")}
              accounts={shared}
              emptyText={
                <Trans
                  i18nKey="accounts.page.sharedEmpty"
                  components={{
                    link: (
                      <Link
                        to="/invitations"
                        className="text-primary underline underline-offset-4"
                      />
                    ),
                  }}
                />
              }
            />
          </>
        )}
      </div>

      <CreateAccountModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

export default AccountsPage;
