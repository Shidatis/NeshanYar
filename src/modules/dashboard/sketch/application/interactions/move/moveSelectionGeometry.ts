import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

export interface MoveDelta {
  dx: number;
  dy: number;
}

/**
 * Calculate movement in document coordinates.
 */
export function calculateMoveDelta(
  start: Point,
  current: Point,
): MoveDelta | null {
  if (![start.x, start.y, current.x, current.y].every(Number.isFinite)) {
    return null;
  }

  const dx = current.x - start.x;
  const dy = current.y - start.y;

  if (dx === 0 && dy === 0) {
    return null;
  }

  return { dx, dy };
}

/**
 * Produces a temporary moved document.
 *
 * Does not mutate the original document
 * or create a history entry.
 */
export function previewMoveSelection(
  document: SketchDocument,
  selectedIds: readonly string[],
  delta: MoveDelta | null,
): SketchDocument {
  if (
    !delta ||
    !Number.isFinite(delta.dx) ||
    !Number.isFinite(delta.dy) ||
    (delta.dx === 0 && delta.dy === 0) ||
    selectedIds.length === 0
  ) {
    return document;
  }

  const ids = new Set(selectedIds);

  let changed = false;

  const items = document.items.map((item) => {
    if (!ids.has(item.id)) {
      return item;
    }

    changed = true;

    return {
      ...item,
      transform: {
        ...item.transform,
        e: item.transform.e + delta.dx,
        f: item.transform.f + delta.dy,
      },
    };
  });

  if (!changed) {
    return document;
  }

  return {
    ...document,
    items,
  };
}
