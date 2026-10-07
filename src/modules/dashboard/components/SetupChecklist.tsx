"use client";

import Button from "st/components/Button";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";

export type SetupChecklistItem = {
  id: string;
  label: string;
  completed?: boolean;
};

export interface SetupChecklistProps {
  title?: string;
  items: SetupChecklistItem[];
  closeLabel?: string;
  onClose?: () => void;
  onToggleItem?: (id: string) => void;
  className?: string;
}

const ChecklistIndicator = ({ completed }: { completed: boolean }) => (
  <span
    aria-hidden
    className={cn(
      "rounded-6r size-6 shrink-0 border border-solid",
      completed
        ? "border-border-brand bg-primary-300"
        : "border-border-subtle bg-surface-defaultWhite",
    )}
  />
);

const SetupChecklist = ({
  title = "چک‌لیست راه‌اندازی",
  items,
  closeLabel = "بستن چک‌لیست",
  onClose,
  onToggleItem,
  className,
}: SetupChecklistProps) => {
  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;

  return (
    <div
      className={cn(
        "gap-16x rounded-8r border-border-brandSubtle bg-surface-brandSubtle p-16x flex w-full flex-col items-center border",
        className,
      )}
    >
      <div className="gap-8x border-border-subtle pb-8x flex w-full items-center border-b">
        <h6 className="heading-b6 text-font-default min-w-0 flex-1 text-start">
          {title}
        </h6>
        <p className="body-base text-font-default shrink-0 whitespace-nowrap">
          {formatNumber(completedCount)} از {formatNumber(totalCount)}
        </p>
      </div>

      {items.map((item) => {
        const content = (
          <>
            <ChecklistIndicator completed={!!item.completed} />
            <p
              className={cn(
                "body-base min-w-0 flex-1 text-start",
                item.completed
                  ? "text-font-brand line-through"
                  : "text-font-default",
              )}
            >
              {item.label}
            </p>
          </>
        );

        if (!onToggleItem) {
          return (
            <div key={item.id} className="gap-8x flex w-full items-center">
              {content}
            </div>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onToggleItem(item.id)}
            aria-pressed={!!item.completed}
            className="gap-8x flex w-full cursor-pointer appearance-none items-center bg-transparent p-0"
          >
            {content}
          </button>
        );
      })}

      <Button
        variant="outlined"
        color="ghost"
        size="lg"
        className="w-full"
        onPress={onClose}
      >
        {closeLabel}
      </Button>
    </div>
  );
};

export default SetupChecklist;
