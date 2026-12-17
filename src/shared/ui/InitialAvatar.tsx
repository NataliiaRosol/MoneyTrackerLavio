import { cn } from "@/lib/utils";

type InitialAvatarProps = {
  // імʼя чи email: показується перша літера
  name: string;
  className?: string;
};

// акцентне коло з першою літерою; поруч завжди є повне імʼя, тож для скрінрідера воно приховане
function InitialAvatar({ name, className }: InitialAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full bg-lilac text-16 font-semibold text-primary",
        className,
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export { InitialAvatar };
export type { InitialAvatarProps };
