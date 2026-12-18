import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants, StatusScreen } from "@/shared/ui";
import NotFoundPage from "./NotFoundPage";
import { useTranslation } from "react-i18next";

const homeLinkClassName = cn(buttonVariants(), "w-auto px-6");

function getErrorText(error: unknown): string {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`;
  if (error instanceof Error) return error.message;
  return String(error);
}

// errorElement кореневого роуту: сюди падає будь-яка помилка рендеру сторінки
function ErrorPage() {
  const { t } = useTranslation();
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }

  return (
    <StatusScreen
      visual={
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full bg-rose-pale text-rose"
        >
          <TriangleAlert className="size-7" />
        </span>
      }
      title={t("errorPage.title")}
      description={t("errorPage.description")}
      actions={
        <>
          {/* повне перезавантаження скидає і стан, і кеш запитів */}
          <Button
            variant="active"
            className="w-auto px-6"
            onClick={() => window.location.reload()}
          >
            {t("errorPage.reload")}
          </Button>
          <Link to="/" replace className={homeLinkClassName}>
            {t("errorPage.home")}
          </Link>
        </>
      }
    >
      {/* текст помилки показуємо тільки в dev, повний stack є в консолі */}
      {import.meta.env.DEV && (
        <pre className="mt-6 max-h-48 w-full max-w-xl overflow-auto rounded-[10px] bg-rose-pale p-4 text-left text-12 whitespace-pre-wrap text-rose">
          {getErrorText(error)}
        </pre>
      )}
    </StatusScreen>
  );
}

export default ErrorPage;
