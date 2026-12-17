import { useState } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { MenuIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { textVariants } from "@/shared/ui";
import { NavList } from "./NavList";
import { useTranslation } from "react-i18next";

type MobileNavProps = {
  className?: string;
};

// кнопка-бургер у шапці й висувна панель з навігацією; на десктопі її замінює Sidebar
function MobileNav({ className }: MobileNavProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        aria-label={t("nav.open")}
        className={cn(
          "-ml-2 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink transition-colors outline-none hover:bg-surface focus-visible:ring-3 focus-visible:ring-ring/50",
          className,
        )}
      >
        <MenuIcon className="size-5" />
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-[rgb(39_35_57/0.4)] duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Popup className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-white px-5 pt-5 pb-8 shadow-[1px_0_16px_rgb(39_35_57/0.08)] outline-none duration-200 data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left">
          <div className="flex items-center justify-between gap-4">
            <DialogPrimitive.Title
              className={textVariants({
                size: "lg",
                weight: "bold",
                color: "primary",
              })}
            >
              Lavio
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label={t("common.close")}
              className="-mr-2 flex size-9 cursor-pointer items-center justify-center rounded-md text-muted transition-colors outline-none hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <XIcon className="size-5" />
            </DialogPrimitive.Close>
          </div>

          <nav className="mt-8">
            <NavList onNavigate={() => setOpen(false)} className="gap-5" />
          </nav>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export { MobileNav };
export type { MobileNavProps };
