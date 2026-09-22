"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "st/utils/utils";

export type BoardItemProps = {
  children: ReactNode;
  className?: string;
} & HTMLAttributes<HTMLDivElement>;

/**
 * Presentational card shell for board content.
 * Does not wrap `GridListItem` — use inside `BoardColumn`'s render prop.
 */
export default function BoardItem({
  children,
  className,
  ...rest
}: BoardItemProps) {
  return (
    <div
      className={cn(
        "rounded-6r border border-border-subtle bg-surface-defaultWhite p-12x",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
