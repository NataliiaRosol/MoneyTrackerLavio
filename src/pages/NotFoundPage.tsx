import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { buttonVariants, StatusScreen, Text } from "@/shared/ui";
import { useTranslation } from "react-i18next";

const homeLinkClassName = cn(
  buttonVariants({ variant: "active" }),
  "w-auto px-6",
);

function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <StatusScreen
      visual={
        <Text size="display" weight="semibold" className="text-violet">
          404
        </Text>
      }
      title={t("notFound.title")}
      description={t("notFound.description")}
      actions={
        // для гостя RequireAuth на "/" сам перекине на /login
        <Link to="/" replace className={homeLinkClassName}>
          {t("errorPage.home")}
        </Link>
      }
    />
  );
}

export default NotFoundPage;
