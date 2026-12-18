import { Outlet } from "react-router-dom";
import { LanguageSwitcher, Text, ThemeToggle } from "@/shared/ui";
import mainImage from "@/assets/main.png";
import { useTranslation } from "react-i18next";

function AuthLayout() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-svh w-full bg-white">
      <aside className="hidden w-1/3 flex-col bg-lilac px-10 py-12 lg:flex">
        <Text as="span" size="xl" weight="bold" className="text-primary">
          Lavio
        </Text>

        <div className="mt-10 flex flex-col gap-4">
          <Text as="h1" size="display" weight="semibold" className="text-ink">
            {t("auth.layout.titleLine1")}
            <br />
            {t("auth.layout.titleLine2")}
          </Text>
          <Text size="base" className="text-muted">
            {t("auth.layout.subtitle")}
          </Text>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <img src={mainImage} alt="Lavio" className="w-full max-w-xs" />
        </div>

        <div className="flex flex-col">
          <Text size="xs" className="leading-7 text-muted">
            {t("auth.layout.privateNote")}
          </Text>
          <Text size="xs" className="leading-7 text-muted">
            © {new Date().getFullYear()} Lavio ·{" "}
            {t("auth.layout.privacyPolicy")}
          </Text>
        </div>
      </aside>

      {/* pt-24 на телефоні: щоб перемикач мови у верхньому куті не наліз на логотип */}
      <main className="relative flex w-full flex-1 flex-col items-center justify-center px-4 pt-24 pb-12 sm:px-6 lg:w-2/3 lg:py-12">
        {/* гість теж має змінити мову ще до входу */}
        <div className="absolute top-6 right-4 flex items-center gap-2 sm:right-6">
          <ThemeToggle />
          <LanguageSwitcher className="w-52 sm:w-56" />
        </div>

        <Text
          as="span"
          size="xl"
          weight="bold"
          className="mb-8 text-primary lg:hidden"
        >
          Lavio
        </Text>

        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
