import type { Key, ListData } from "react-stately";
import type { ReactNode } from "react";

/** Minimum shape every board card must satisfy. */
export type BoardItemBase = {
  id: Key;
  columnId: string;
};

export type BoardList<T extends BoardItemBase> = ListData<T>;

export type BoardColumnHeaderProps = {
  columnId: string;
  title?: ReactNode;
  index?: ReactNode;
  itemCount: number;
  countLabel?: ReactNode;
};

export type RenderBoardItem<T extends BoardItemBase> = (
  item: T,
) => ReactNode;
