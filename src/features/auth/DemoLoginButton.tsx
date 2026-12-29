import { getErrorMessage } from "@/shared/api";
import { Button, FieldError } from "@/shared/ui";
import { useTranslation } from "react-i18next";
import { useDemoLogin } from "./auth.hooks";

// після успіху GuestOnly сам перекине на головну (/)
function DemoLoginButton() {
  const { t } = useTranslation();
  const demoLogin = useDemoLogin();

  return (
    <div className="flex flex-col gap-2">
      <Button disabled={demoLogin.isPending} onClick={() => demoLogin.mutate()}>
        {t("auth.demo.submit")}
      </Button>
      {demoLogin.error && (
        <FieldError errors={[{ message: getErrorMessage(demoLogin.error) }]} />
      )}
    </div>
  );
}

export { DemoLoginButton };
