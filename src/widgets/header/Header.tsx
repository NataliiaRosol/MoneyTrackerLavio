import type { ReactNode } from "react";
import { LanguageToggle, Text, ThemeToggle } from "@/shared/ui";
import { Breadcrumbs } from "./Breadcrumbs";
import { UserInfo } from "./UserInfo";

type HeaderProps = {
  // кнопка мобільного меню: на телефоні й планшеті замість бокової панелі
  menu?: ReactNode;
};

function Header({ menu }: HeaderProps) {
  return (
    // на малих екранах шапка завжди видима (навігація лише в ній): прокручується тільки main під нею, див. AppLayout
    <header className="relative z-40 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-surface bg-white px-(--page-gutter) shadow-[0_1px_6px_rgb(39_35_57/0.04)] lg:h-20">
      <div className="flex min-w-0 items-center gap-3">
        {menu}
        <Text
          as="span"
          size="lg"
          weight="bold"
          color="primary"
          className="lg:hidden"
        >
          Lavio
        </Text>
        <div className="hidden min-w-0 lg:block">
          <Breadcrumbs />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-6">
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <LanguageToggle />
        </div>
        <UserInfo />
      </div>
    </header>
  );
}

export { Header };
export type { HeaderProps };
