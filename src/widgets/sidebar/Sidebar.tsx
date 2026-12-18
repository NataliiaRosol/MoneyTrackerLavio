import { Text } from "@/shared/ui";
import { NavList } from "./NavList";

// лише на десктопі; на менших екранах навігація — у MobileNav
function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-surface bg-white px-5 pt-8 shadow-[1px_0_6px_rgb(39_35_57/0.04)] lg:flex">
      <Text as="span" size="lg" weight="bold" color="primary">
        Lavio
      </Text>

      <nav className="mt-8">
        <NavList />
      </nav>
    </aside>
  );
}

export { Sidebar };
