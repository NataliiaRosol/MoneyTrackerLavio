import { useMe } from "@/features/auth";
import {
  PasswordCard,
  PersonalDataCard,
  PreferencesCard,
} from "@/features/settings";
import { ErrorState, Loader, PageHeader } from "@/shared/ui";
import { useTranslation } from "react-i18next";

function SettingsPage() {
  const { t } = useTranslation();
  const { data: user, error, refetch, isFetching } = useMe();

  return (
    <div>
      <PageHeader
        title={t("settings.page.title")}
        subtitle={t("settings.page.subtitle")}
      />

      {/* форми беруть початкові значення з юзера, тому монтуємо їх, коли він уже є */}
      {user ? (
        <div className="mx-(--page-gutter) mb-(--page-y) grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="flex flex-col gap-5">
            <PersonalDataCard user={user} />
            {/* демо-юзеру бекенд не дає змінити пароль */}
            {!user.isDemo && <PasswordCard />}
          </div>

          <PreferencesCard user={user} />
        </div>
      ) : error ? (
        <ErrorState
          className="mx-(--page-gutter) mb-(--page-y)"
          title={t("settings.page.loadFailed")}
          error={error}
          onRetry={refetch}
          retrying={isFetching}
        />
      ) : (
        <Loader />
      )}
    </div>
  );
}

export default SettingsPage;
