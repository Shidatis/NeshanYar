import type { SketchItem } from "./items";

export function cloneItems(
  originals: readonly SketchItem[],
  ids: readonly string[],
  dx = 0,
  dy = 0,
  preserveExternalParent = false,
): SketchItem[] {
  if (
    originals.length !== ids.length ||
    new Set(ids).size !== ids.length ||
    !Number.isFinite(dx) ||
    !Number.isFinite(dy)
  ) {
    throw new Error("Invalid clone arguments");
  }

  const idMap = new Map(
    originals.map((item, index) => [item.id, ids[index]] as const),
  );

  return originals.map((item, index) => {
    const copy: SketchItem = structuredClone(item);

    copy.id = ids[index];

    copy.parentId =
      (item.parentId != null ? idMap.get(item.parentId) : undefined) ??
      (preserveExternalParent ? item.parentId : null) ??
      null;

    if (copy.type !== "group") {
      copy.transform.e += dx;
      copy.transform.f += dy;
    }

    return copy;
  });
}
