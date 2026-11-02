import type { ReactNode } from "react";
import { cn } from "st/utils/utils";

export const Kbd = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <kbd
    dir="ltr"
    className={cn(
      "body-xs border-border-subtle bg-surface-default text-font-neutral rounded-6r px-4x inline-flex h-5 min-w-5 items-center justify-center border border-b-2 font-[inherit]",
      className,
    )}
  >
    {children}
  </kbd>
);
