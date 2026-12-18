import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { restoreSession } from "@/shared/api";
import { Button, StatusScreen } from "@/shared/ui";

type SessionUnavailableProps = {
  // true — коли немає жодного лейауту (RequireAuth), false — всередині AuthLayout
  fullScreen?: boolean;
};

// при старті не вдалося перевірити сесію: немає мережі або сервер лежить.
// cookie, найімовірніше, ще дійсна, тож не відправляємо на /login, а пропонуємо повторити
function SessionUnavailable({ fullScreen = false }: SessionUnavailableProps) {
  const { t } = useTranslation();
  const [isRetrying, setIsRetrying] = useState(false);

  // інтернет повернувся — пробуємо самі, не чекаючи на кнопку
  useEffect(() => {
    const retryOnOnline = () => void restoreSession();
    window.addEventListener("online", retryOnOnline);
    return () => window.removeEventListener("online", retryOnOnline);
  }, []);

  // на успіх чи 401 статус сесії зміниться, і guard сам прибере цей екран
  const retry = () => {
    setIsRetrying(true);
    void restoreSession().finally(() => setIsRetrying(false));
  };

  return (
    <StatusScreen
      fullScreen={fullScreen}
      visual={
        <span
          aria-hidden
          className={cn(
            "flex items-center justify-center rounded-full bg-rose-pale text-rose",
            fullScreen ? "size-16" : "size-10",
          )}
        >
          <WifiOff className={fullScreen ? "size-7" : "size-5"} />
        </span>
      }
      title={t("sessionUnavailable.title")}
      description={t("sessionUnavailable.description")}
      actions={
        <Button
          variant="active"
          className={cn(fullScreen && "w-auto px-6")}
          disabled={isRetrying}
          onClick={retry}
        >
          {t("sessionUnavailable.retry")}
        </Button>
      }
    />
  );
}

export { SessionUnavailable };
export type { SessionUnavailableProps };
