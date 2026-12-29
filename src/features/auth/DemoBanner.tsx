import { Text } from "@/shared/ui";
import { useTranslation } from "react-i18next";
import { useMe } from "./auth.hooks";

function DemoBanner() {
  const { t } = useTranslation();
  const { data: user } = useMe();

  if (!user?.isDemo) return null;

  return (
    <div
      role="note"
      className="shrink-0 border-b border-surface bg-lilac px-(--page-gutter) py-2.5"
    >
      <Text size="xs" color="ink">
        {t("auth.demo.banner")}
      </Text>
    </div>
  );
}

export { DemoBanner };
