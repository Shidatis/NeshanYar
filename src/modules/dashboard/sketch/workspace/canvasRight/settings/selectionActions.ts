import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";

import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

import {
  expandGroupSelection,
  getSelectionRoots,
} from "@/modules/dashboard/sketch/domain/groups/groupTree";

const registry = createSketchOperationRegistry();

export function mirrorSelectedItems(
  session: SketchSession,
  axis: "horizontal" | "vertical",
): boolean {
  if (session.textEdit.getSnapshot()) return false;

  const document = session.documentStore.getState().getDocument();
  const selectedIds = session.editorStore.getState().selectedIds;

  const change = registry.buildChange(
    "mirror-selection",
    { document, selectedIds },
    { axis },
  );

  if (!change) return false;

  session.documentStore.getState().applyChange(change);
  return true;
}

export function duplicateSelectedItems(
  session: SketchSession,
  dx = 20,
  dy = 20,
): boolean {
  if (session.textEdit.getSnapshot()) return false;

  const document = session.documentStore.getState().getDocument();
  const selectedIds = session.editorStore.getState().selectedIds;

  const roots = getSelectionRoots(document.items, selectedIds);

  const sourceIds = new Set(
    expandGroupSelection(
      document.items,
      roots.map((item) => item.id),
    ),
  );

  const originals = document.items.filter((item) => sourceIds.has(item.id));

  if (originals.length === 0) return false;

  const ids = originals.map(() => crypto.randomUUID());

  const change = registry.buildChange(
    "duplicate-selection",
    { document, selectedIds },
    { ids, dx, dy },
  );

  if (!change) return false;

  session.documentStore.getState().applyChange(change);

  // The new copies become the active selection.
  const copiedRoots = new Set(roots.map((item) => item.id));

  session.editorStore.getState().selectItems(
    originals
      .filter((item) => copiedRoots.has(item.id))
      .map((item) => ids[originals.indexOf(item)]),
    "replace",
  );

  return true;
}
export function canResetSelectedAppearance(session: SketchSession): boolean {
  if (session.textEdit.getSnapshot()) return false;

  const document = session.documentStore.getState().getDocument();
  const selectedIds = session.editorStore.getState().selectedIds;

  return registry.canExecute("reset-appearance", {
    document,
    selectedIds,
  });
}

export function resetSelectedAppearance(session: SketchSession): boolean {
  if (session.textEdit.getSnapshot()) return false;

  const document = session.documentStore.getState().getDocument();
  const selectedIds = session.editorStore.getState().selectedIds;

  const change = registry.buildChange("reset-appearance", {
    document,
    selectedIds,
  });

  if (!change) return false;

  session.documentStore.getState().applyChange(change);

  return true;
}
