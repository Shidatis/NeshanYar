"use client";

import Button from "st/components/Button";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";

export type SetupChecklistItem = {
  id: string;
  label: string;
  completed?: boolean;
  onPress?: () => void;
};

export interface SetupChecklistProps {
  title?: string;
  items: SetupChecklistItem[];
  closeLabel?: string;
  onClose?: () => void;
  className?: string;
}

const ChecklistIndicator = ({ completed }: { completed: boolean }) => (
  <span
    aria-hidden
    className={cn(
      "size-6 shrink-0 rounded-6r border border-solid",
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
  className,
}: SetupChecklistProps) => {
  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center gap-16x rounded-8r border border-border-brandSubtle bg-surface-brandSubtle p-16x",
        className,
      )}
    >
      <div className="flex w-full items-center gap-8x border-b border-border-subtle pb-8x">
        <h6 className="heading-b6 min-w-0 flex-1 text-start text-font-default">
          {title}
        </h6>
        <p className="body-base shrink-0 text-font-default whitespace-nowrap">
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

        if (item.completed || !item.onPress) {
          return (
            <div key={item.id} className="flex w-full items-center gap-8x">
              {content}
            </div>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={item.onPress}
            className="flex w-full cursor-pointer items-center gap-8x appearance-none bg-transparent p-0"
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
