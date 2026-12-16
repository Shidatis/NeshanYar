import type { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import { getItemEditorRotation } from "./rotationAngle";
import { getRenderableSelectionIds } from "../../../domain/groups/groupTree";

type RotationSnapshot = {
  selectionVersion: number;
  angle: number;
};

function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360;
}

function getInitialSelectionAngle(
  document: SketchDocument,
  selectedIds: readonly string[],
): number | null {
  const itemsById = new Map(
    document.items.map((item) => [item.id, item] as const),
  );

  let maxAngle = -Infinity;

  if (selectedIds.some(id => !itemsById.get(id)?.visible)) return null;
  for (const id of getRenderableSelectionIds(document.items, selectedIds)) {
    const item = itemsById.get(id);

    if (!item || item.visible === false) {
      return null;
    }

    const { a, b, c, d, e, f } = item.transform;

    if (
      ![a, b, c, d, e, f].every(Number.isFinite) ||
      Math.hypot(a, b) <= 1e-12 ||
      Math.hypot(c, d) <= 1e-12
    ) {
      return null;
    }

    // Consistent with the current single-shape
    // Rotation input in getShapeProperties.
    const normalized = getItemEditorRotation(item);

    const angle =
      Math.abs(normalized - 360) < 1e-10 || Math.abs(normalized) < 1e-10
        ? 0
        : normalized;

    maxAngle = Math.max(maxAngle, angle);
  }

  return Number.isFinite(maxAngle) ? maxAngle : null;
}

function getSelectionKey(selectedIds: readonly string[]): string | null {
  const uniqueIds = [...new Set(selectedIds)];

  if (!uniqueIds.length) {
    return null;
  }

  return JSON.stringify(uniqueIds.sort());
}

export function createSelectionRotationState() {
  const snapshots = new WeakMap<SketchDocument, RotationSnapshot>();
  const listeners = new Set<() => void>();

  let activeSelectionKey: string | null = null;
  let selectionVersion = 0;

  function syncSelection(selectedIds: readonly string[]): boolean {
    const nextKey = getSelectionKey(selectedIds);

    if (nextKey === activeSelectionKey) {
      return false;
    }

    activeSelectionKey = nextKey;
    selectionVersion++;

    return true;
  }

  function getAngle(
    document: SketchDocument,
    selectedIds: readonly string[],
  ): number | null {
    syncSelection(selectedIds);
    if (selectedIds.length === 1 && !document.items.some(item =>
      item.id === selectedIds[0] && item.type === "group")) return null;

    if (!activeSelectionKey) {
      return null;
    }

    const snapshot = snapshots.get(document);

    if (snapshot && snapshot.selectionVersion === selectionVersion) {
      return snapshot.angle;
    }

    // Establish a baseline for this document snapshot.
    const initialAngle = getInitialSelectionAngle(document, selectedIds);

    if (initialAngle === null) {
      return null;
    }

    snapshots.set(document, {
      selectionVersion,
      angle: initialAngle,
    });

    return initialAngle;
  }

  function preserve(
    before: SketchDocument,
    after: SketchDocument,
    selectedIds: readonly string[],
  ): void {
    const angle = getAngle(before, selectedIds);

    if (angle === null) return;

    const existing = snapshots.get(after);

    // Preserve an existing history snapshot for Undo/Redo.
    if (existing?.selectionVersion === selectionVersion) {
      return;
    }

    snapshots.set(after, {
      selectionVersion,
      angle,
    });
  }

  function recordRotation(
    before: SketchDocument,
    after: SketchDocument,
    selectedIds: readonly string[],
    deltaDegrees: number,
  ): boolean {
    if (!Number.isFinite(deltaDegrees)) {
      return false;
    }

    const previousAngle = getAngle(before, selectedIds);

    if (previousAngle === null) {
      return false;
    }

    snapshots.set(after, {
      selectionVersion,
      angle: normalizeAngle(previousAngle + deltaDegrees),
    });
    for (const listener of listeners) listener();

    return true;
  }

  return {
    syncSelection,
    getAngle,
    preserve,
    recordRotation,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}
