"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import type { Key } from "react-stately";
import {
  GridList,
  GridListItem,
  type GridListProps,
} from "react-aria-components";
import { cn } from "st/utils/utils";
import { useBoardColumnDnD } from "./useBoardColumnDnD";
import type { BoardItemBase, BoardList, RenderBoardItem } from "./types";

export type BoardColumnProps<T extends BoardItemBase> = {
  list: BoardList<T>;
  columnId: string;
  title?: ReactNode;
  /** Stage number / badge content shown before the title. */
  index?: ReactNode;
  /** Overrides the default count text next to the title. */
  countLabel?: ReactNode;
  /** Formats the default count when `countLabel` is omitted. */
  formatCount?: (count: number) => ReactNode;
  className?: string;
  headerClassName?: string;
  listClassName?: string;
  itemClassName?: string | ((item: T) => string | undefined);
  /** Full header override (skips default title / index / count). */
  header?: ReactNode;
  renderEmptyState?: () => ReactNode;
  /**
   * Optional drag handle (must use RAC `Button` with `slot="drag"`).
   * When omitted, the whole row is draggable (`selectionMode="none"`).
   */
  renderDragHandle?: (item: T) => ReactNode;
  children: RenderBoardItem<T>;
  getItemLabel?: (item: T) => string;
  dragType?: string;
  isDisabled?: boolean;
  onLockedDragAttempt?: () => void;
  selectionMode?: GridListProps<T>["selectionMode"];
  "aria-label"?: string;
  onColumnChange?: (
    itemId: Key,
    columnId: string,
    previousColumnId: string,
  ) => void;
};

export default function BoardColumn<T extends BoardItemBase>({
  list,
  columnId,
  title,
  index,
  countLabel,
  formatCount,
  className,
  headerClassName,
  listClassName,
  itemClassName,
  header,
  renderEmptyState,
  renderDragHandle,
  children,
  getItemLabel,
  dragType,
  isDisabled,
  onLockedDragAttempt,
  selectionMode = "none",
  "aria-label": ariaLabel,
  onColumnChange,
}: BoardColumnProps<T>) {
  const items = list.items.filter((item) => item.columnId === columnId);
  const dndActive = !isDisabled;
  const lockedDragStart = useRef<{ x: number; y: number } | null>(null);
  const handleLockedPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDisabled || !onLockedDragAttempt) return;
    lockedDragStart.current = { x: event.clientX, y: event.clientY };
  };
  const handleLockedPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = lockedDragStart.current;
    if (!start || !onLockedDragAttempt) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) {
      return;
    }
    lockedDragStart.current = null;
    onLockedDragAttempt();
  };
  const handleLockedPointerUp = () => {
    lockedDragStart.current = null;
  };
  const { dragAndDropHooks } = useBoardColumnDnD({
    list,
    columnId,
    dragType,
    getItemLabel,
    isDisabled: !dndActive,
    onColumnChange,
  });

  const resolvedCountLabel =
    countLabel ?? (formatCount ? formatCount(items.length) : items.length);

  return (
    <section
      className={cn("gap-12x flex min-w-0 flex-1 flex-col", className)}
      data-column-id={columnId}
    >
      {header ?? (
        <header
          className={cn(
            "gap-8x border-border-brandSubtle flex flex-row items-center justify-between  border-b",
            headerClassName,
          )}
        >
          <div className="gap-8x flex min-w-0 flex-row items-center">
            {index != null ? (
              <span className="border-border-brand bg-surface-brandSubtle text-font-brand rounded-6r inline-flex size-8 shrink-0 items-center justify-center border text-sm font-medium">
                {index}
              </span>
            ) : null}
            {title != null ? (
              <h3 className="heading-b6 text-font-default truncate">{title}</h3>
            ) : null}
          </div>
          <span className="body-base text-font-neutral shrink-0">
            {resolvedCountLabel}
          </span>
        </header>
      )}

      <GridList
        aria-label={ariaLabel ?? (typeof title === "string" ? title : columnId)}
        items={items}
        selectionMode={selectionMode}
        dragAndDropHooks={dndActive ? dragAndDropHooks : undefined}
        renderEmptyState={renderEmptyState}
        className={cn(
          "gap-12x drop-target:bg-surface-brandSubtle flex min-h-40 flex-1 flex-col overflow-y-auto outline-none",
          listClassName,
        )}
      >
        {(item) => {
          const label = getItemLabel?.(item) ?? String(item.id);
          const resolvedItemClassName =
            typeof itemClassName === "function"
              ? itemClassName(item)
              : itemClassName;

          return (
            <GridListItem
              id={item.id}
              textValue={label}
              className={cn(
                "dragging:opacity-50 selected:bg-surface-brandSubtle focus-visible:ring-border-brand outline-none focus-visible:ring-2",
                resolvedItemClassName,
              )}
              onPointerDown={handleLockedPointerDown}
              onPointerMove={handleLockedPointerMove}
              onPointerUp={handleLockedPointerUp}
              onPointerCancel={handleLockedPointerUp}
            >
              {children(item)}
              {renderDragHandle?.(item)}
            </GridListItem>
          );
        }}
      </GridList>
    </section>
  );
}
