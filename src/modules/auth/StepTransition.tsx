"use client";

import { cn } from "st/utils/utils";

export function StepTransition({
  stepKey,
  className,
  children,
}: {
  stepKey: string | number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      key={stepKey}
      className={cn(
        "contents *:animate-in *:fade-in *:slide-in-from-bottom-2 *:duration-300 *:ease-out",
        className,
      )}
    >
      {children}
    </div>
  );
}
