import { useNavigate } from "react-router-dom";
import { useMe } from "@/features/auth";
import { PageHeader } from "@/shared/ui";
import { MonthOverview } from "@/widgets/overview";
import { RecentTransactions } from "@/widgets/transactions";
import { useTranslation } from "react-i18next";

function HomePage() {
  const { t } = useTranslation();
  const { data: user } = useMe();
  const name = user ? user.name || user.email : "";
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        // поки юзер вантажиться, не показуємо «Доброго дня, !»
        title={name ? t("home.greetingName", { name }) : t("home.greeting")}
        subtitle={t("home.subtitle")}
        actionText={t("accounts.details.addTransaction")}
        onAction={() => navigate("/transactions/new")}
      />

      <div className="mx-(--page-gutter) mb-(--page-y) flex flex-col gap-7.5">
        <MonthOverview />
        <RecentTransactions />
      </div>
    </div>
  );
}

export default HomePage;
