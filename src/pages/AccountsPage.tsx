import { useState } from "react";
import {
  AccountsSection,
  CreateAccountModal,
  OwnBalanceNote,
  useAccounts,
} from "@/features/accounts";
import { Loader, PageHeader } from "@/shared/ui";
import { useTranslation } from "react-i18next";

function AccountsPage() {
  const { t } = useTranslation();
  const { data: accounts, isPending } = useAccounts();
  const [createOpen, setCreateOpen] = useState(false);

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

        {isPending ? (
          <Loader />
        ) : (
          <AccountsSection
            title={t("accounts.page.mine")}
            accounts={accounts}
            emptyText={t("accounts.page.empty")}
          />
        )}
      </div>

      <CreateAccountModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

export default AccountsPage;
