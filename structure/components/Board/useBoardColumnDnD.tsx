"use client";

import {
  DropIndicator,
  isTextDropItem,
  useDragAndDrop,
  type DragAndDropHooks,
} from "react-aria-components";
import type { Key } from "react-stately";
import { BOARD_ITEM_DRAG_TYPE } from "./constants";
import { moveBoardItem } from "./moveBoardItem";
import type { BoardItemBase, BoardList } from "./types";

export type UseBoardColumnDnDOptions<T extends BoardItemBase> = {
  list: BoardList<T>;
  columnId: string;
  dragType?: string;
  getItemLabel?: (item: T) => string;
  isDisabled?: boolean;
  renderDropIndicator?: DragAndDropHooks<T>["renderDropIndicator"];
  onColumnChange?: (
    itemId: Key,
    columnId: string,
    previousColumnId: string,
  ) => void;
};

export function useBoardColumnDnD<T extends BoardItemBase>({
  list,
  columnId,
  dragType = BOARD_ITEM_DRAG_TYPE,
  getItemLabel = (item) => String(item.id),
  isDisabled,
  renderDropIndicator: renderDropIndicatorProp,
  onColumnChange,
}: UseBoardColumnDnDOptions<T>) {
  const { dragAndDropHooks } = useDragAndDrop<T>({
    isDisabled,
    getItems(_keys, items) {
      return items.map((item) => ({
        [dragType]: String(item.id),
        "text/plain": getItemLabel(item),
      }));
    },
    acceptedDragTypes: [dragType],
    getDropOperation: () => "move",
    renderDropIndicator:
      renderDropIndicatorProp ??
      ((target) => (
        <DropIndicator
          target={target}
          className="bg-border-brand drop-target:opacity-100 pointer-events-none h-0.5 opacity-0"
        />
      )),
    async onInsert(e) {
      const ids = await Promise.all(
        e.items.filter(isTextDropItem).map((item) => item.getText(dragType)),
      );
      applyColumnMove(list, ids, columnId, onColumnChange);
      if (e.target.dropPosition === "before") {
        list.moveBefore(e.target.key, ids);
      } else if (e.target.dropPosition === "after") {
        list.moveAfter(e.target.key, ids);
      }
    },
    async onRootDrop(e) {
      const ids = await Promise.all(
        e.items.filter(isTextDropItem).map((item) => item.getText(dragType)),
      );
      applyColumnMove(list, ids, columnId, onColumnChange);
    },
    onReorder(e) {
      if (e.target.dropPosition === "before") {
        list.moveBefore(e.target.key, e.keys);
      } else if (e.target.dropPosition === "after") {
        list.moveAfter(e.target.key, e.keys);
      }
    },
  });

  return { dragAndDropHooks };
}

function applyColumnMove<T extends BoardItemBase>(
  list: BoardList<T>,
  ids: string[],
  columnId: string,
  onColumnChange?: (
    itemId: Key,
    columnId: string,
    previousColumnId: string,
  ) => void,
) {
  for (const id of ids) {
    const current = list.getItem(id as Key);
    if (!current || current.columnId === columnId) continue;
    const previousColumnId = current.columnId;
    moveBoardItem(list, id as Key, columnId);
    onColumnChange?.(id as Key, columnId, previousColumnId);
  }
}
