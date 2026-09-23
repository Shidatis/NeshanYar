"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "st/utils/utils";

export type BoardProps = {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;


export default function Board({
  children,
  className,
  "aria-label": ariaLabel = "Board",
  ...rest
}: BoardProps) {
  return (
    <div
      role="region"
      aria-label={ariaLabel}
      className={cn(
        "flex flex-row gap-16x overflow-x-auto items-stretch",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
