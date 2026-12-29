import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { DemoBanner } from "@/features/auth";
import { Header } from "@/widgets/header";
import { MobileNav, Sidebar } from "@/widgets/sidebar";

function AppLayout() {
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  // нова сторінка відкривається з початку. Лише pathname: зміна фільтрів у ?query прокрутку не скидає.
  // Прокручується main на телефоні або window на десктопі, тож скидаємо обидва
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    // на телефоні й планшеті макет рівно на висоту екрана і прокручується лише main:
    // сторінка браузера стоїть, тож Chrome на iOS не ховає свою панель і не скидає прокрутку нагору
    <div className="flex min-h-svh w-full bg-white max-lg:h-dvh">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col max-lg:min-h-0">
        <Header menu={<MobileNav className="lg:hidden" />} />
        <DemoBanner />

        <main
          ref={mainRef}
          className="flex-1 bg-canvas max-lg:overflow-y-auto max-lg:overscroll-contain"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
