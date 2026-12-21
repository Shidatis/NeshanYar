"use client";

import type { Key } from "react-stately";
import type { BoardItemBase, BoardList } from "./types";

/** Moves one item into another column (append). Used by mobile sheet & DnD. */
export function moveBoardItem<T extends BoardItemBase>(
  list: BoardList<T>,
  itemId: Key,
  columnId: string,
) {
  const current = list.getItem(itemId);
  if (!current || current.columnId === columnId) return;
  list.update(itemId, { ...current, columnId });
}
