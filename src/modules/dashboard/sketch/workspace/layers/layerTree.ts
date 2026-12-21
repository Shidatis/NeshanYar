import type { SketchItem } from "../../domain/documents";
import { getGroupNames } from "../../domain/groups/groupNames";
import { getLayerName } from "./layersModel";

export function getLayerTree(
  items: readonly SketchItem[],
  expanded: ReadonlySet<string>,
  search: string,
) {
  const names = getGroupNames(items);
  const byId = new Map(items.map((item) => [item.id, item]));
  const children = new Map<string | null, SketchItem[]>();
  for (const item of [...items].reverse()) {
    const parent =
      item.parentId && byId.get(item.parentId)?.type === "group"
        ? item.parentId
        : null;
    const siblings = children.get(parent) ?? [];
    siblings.push(item);
    children.set(parent, siblings);
  }
  const query = search.trim().toLowerCase();
  const matches = new Set<string>();
  if (query)
    for (const item of items) {
      if (
        !(names.get(item.id) ?? getLayerName(item))
          .toLowerCase()
          .includes(query)
      )
        continue;
      let current: SketchItem | undefined = item;
      const seen = new Set<string>();
      while (current && !seen.has(current.id)) {
        seen.add(current.id);
        matches.add(current.id);
        current = byId.get(current.parentId ?? "");
      }
    }
  const rows: {
    item: SketchItem;
    depth: number;
    name: string;
    count: number;
    expanded: boolean;
  }[] = [];
  const visited = new Set<string>();
  const walk = (parent: string | null, depth: number) => {
    for (const item of children.get(parent) ?? []) {
      if (visited.has(item.id) || (query && !matches.has(item.id))) continue;
      visited.add(item.id);
      const open = Boolean(query) || expanded.has(item.id);
      rows.push({
        item,
        depth,
        name: names.get(item.id) ?? getLayerName(item),
        count: children.get(item.id)?.length ?? 0,
        expanded: open,
      });
      if (item.type === "group" && open) walk(item.id, depth + 1);
    }
  };
  walk(null, 0);
  return rows;
}
