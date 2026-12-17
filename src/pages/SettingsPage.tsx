import { useMe } from "@/features/auth";
import {
  PasswordCard,
  PersonalDataCard,
  PreferencesCard,
} from "@/features/settings";
import { Loader, PageHeader } from "@/shared/ui";
import { useTranslation } from "react-i18next";

function SettingsPage() {
  const { t } = useTranslation();
  const { data: user, isPending } = useMe();

  return (
    <div>
      <PageHeader
        title={t("settings.page.title")}
        subtitle={t("settings.page.subtitle")}
      />

      {isPending && <Loader />}

      {/* форми беруть початкові значення з юзера, тому монтуємо їх, коли він уже є */}
      {user && (
        <div className="mx-(--page-gutter) mb-(--page-y) grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="flex flex-col gap-5">
            <PersonalDataCard user={user} />
            <PasswordCard />
          </div>

          <PreferencesCard user={user} />
        </div>
      )}
    </div>
  );
}

export default SettingsPage;
