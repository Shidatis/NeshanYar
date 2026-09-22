"use client";

import type { Key } from "react-stately";
import Button from "st/components/Button";
import { DownSheet } from "st/components/Modal";
import { cn } from "st/utils/utils";

export type BoardMoveColumnOption = {
  id: string;
  title: string;
  index?: Key | string | number;
};

export type BoardMoveSheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  columns: BoardMoveColumnOption[];
  currentColumnId: string;
  itemLabel?: string;
  onSelect: (columnId: string) => void;
  title?: string;
};

/**
 * Mobile-friendly column picker. Use when pointer DnD is disabled.
 */
export default function BoardMoveSheet({
  isOpen,
  onOpenChange,
  columns,
  currentColumnId,
  itemLabel,
  onSelect,
  title = "انتقال به مرحله",
}: BoardMoveSheetProps) {
  return (
    <DownSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      modalName={title}
      isDismissable
    >
      <div className="flex flex-col gap-16x">
        <div className="flex flex-col gap-4x">
          <h3 className="heading-b5 text-font-default">{title}</h3>
          {itemLabel ? (
            <p className="body-base text-font-neutral line-clamp-2">
              {itemLabel}
            </p>
          ) : null}
        </div>

        <ul className="flex flex-col gap-8x">
          {columns.map((column) => {
            const isCurrent = column.id === currentColumnId;
            return (
              <li key={column.id}>
                <Button
                  variant="outlined"
                  color={isCurrent ? "primary" : "ghost"}
                  size="lg"
                  isDisabled={isCurrent}
                  className={cn(
                    "w-full justify-start gap-8x",
                    isCurrent && "opacity-60",
                  )}
                  onPress={() => {
                    onSelect(column.id);
                    onOpenChange(false);
                  }}
                >
                  {column.index != null ? (
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-6r border border-current">
                      {column.index}
                    </span>
                  ) : null}
                  <span className="truncate">{column.title}</span>
                  {isCurrent ? (
                    <span className="caption-md ms-auto shrink-0">فعلی</span>
                  ) : null}
                </Button>
              </li>
            );
          })}
        </ul>
      </div>
    </DownSheet>
  );
}
