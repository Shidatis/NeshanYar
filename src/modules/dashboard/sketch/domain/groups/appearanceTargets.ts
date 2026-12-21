import type { SketchItem } from "../documents";
import { getGroupDescendantIds } from "./groupTree";

/** Groups have no paint of their own; appearance belongs to their leaves. */
export function getAppearanceTargetIds(
  items: readonly SketchItem[],
  ids: readonly string[],
): string[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  return [
    ...new Set(
      ids.flatMap((id) => {
        const item = byId.get(id);
        if (item?.type !== "group" || !item.visible) return [id];
        const members = getGroupDescendantIds(items, id).filter(
          (child) =>
            byId.get(child)?.type !== "group" || !byId.get(child)?.visible,
        );
        return members.length ? members : [id];
      }),
    ),
  ];
}
