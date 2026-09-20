"use client";

import { ReactNode } from "react";
import { cn } from "st/utils/utils";

interface ITableSelectionToolbarProps {
  selectedCount: number;
  children: ReactNode;
  title?: (selectedCount: number) => ReactNode;
  description?: ReactNode;
  className?: string;
  actionsClassName?: string;
}

const TableSelectionToolbar: React.FC<ITableSelectionToolbarProps> = ({
  selectedCount,
  children,
  title,
  description = "می‌توانید عملیات گروهی را برای موارد انتخاب‌شده انجام دهید.",
  className,
  actionsClassName,
}) => {
  if (selectedCount === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-100 flex items-end justify-center"
      role="presentation"
    >
      <section
        aria-label="عملیات گروهی جدول"
        className={cn(
          "border-border-subtle bg-surface-default gap-12x p-16x pointer-events-auto flex w-full  flex-col border shadow-sm md:flex-row md:items-center md:justify-between",
          className,
        )}
      >
        <div className="gap-4x flex min-w-0 flex-col">
          <p className="heading-6 text-font-default" aria-live="polite">
            {title
              ? title(selectedCount)
              : `${selectedCount} مورد انتخاب شده است.`}
          </p>
          {description && (
            <p className="body-base text-font-neutral">{description}</p>
          )}
        </div>

        <div
          className={cn(
            "gap-8x flex shrink-0 flex-wrap items-center",
            actionsClassName,
          )}
        >
          {children}
        </div>
      </section>
    </div>
  );
};

export default TableSelectionToolbar;
