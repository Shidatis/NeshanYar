import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import {
  expandGroupSelection,
  getSelectionRoots,
} from "@/modules/dashboard/sketch/domain/groups/groupTree";
import { designNextTextToVectorItem } from "@/modules/dashboard/sketch/commands/convert-to-curves/designNextTextToCurves";
import { getConvertibleTextItems } from "@/modules/dashboard/sketch/operations/convert-text-to-curves/definition";
import { weldWithDesignNext } from "@/modules/dashboard/sketch/commands/weld/designNextWeld";
import { breakApartWithDesignNext } from "@/modules/dashboard/sketch/commands/break-apart/designNextBreakApart";
import { getBreakApartTarget } from "@/modules/dashboard/sketch/operations/break-apart";
import {
  getOutlineTargets,
  convertOutlineWithDesignNext,
} from "@/modules/dashboard/sketch/commands/convert-outline/designNextOutline";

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

  session.documentStore
    .getState()
    .applyChange(
      change,
      axis === "horizontal"
        ? "شکل به‌صورت افقی قرینه شد"
        : "شکل به‌صورت عمودی قرینه شد",
    );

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

  const ids = originals.map(() => createSketchId());

  const change = registry.buildChange(
    "duplicate-selection",
    { document, selectedIds },
    { ids, dx, dy },
  );

  if (!change) return false;

  session.documentStore
    .getState()
    .applyChange(change, "اشکال انتخاب‌شده تکثیر شدند");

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

  session.documentStore
    .getState()
    .applyChange(change, "ظاهر اشکال بازنشانی شد");

  return true;
}

export async function convertSelectedTextToCurves(
  session: SketchSession,
): Promise<boolean> {
  if (session.textEdit.getSnapshot()) return false;

  const document = session.documentStore.getState().getDocument();

  const selectedIds = session.editorStore.getState().selectedIds;
  const styleOwnerId = session.editorStore.getState().selectionStyleOwnerId;

  const selected = new Set(selectedIds);

  const targets = getConvertibleTextItems({
    document,
    selectedIds,
  });

  if (!targets.length) return false;

  // Stage 2: DesignNext text engine.
  const converted = await Promise.all(
    targets.map((item) => designNextTextToVectorItem(item)),
  );

  const currentDocument = session.documentStore.getState().getDocument();

  const currentSelection = session.editorStore.getState().selectedIds;

  if (
    currentDocument !== document ||
    session.textEdit.getSnapshot() ||
    currentSelection.length !== selectedIds.length ||
    !currentSelection.every((id) => selected.has(id))
  ) {
    return false;
  }

  // One Operation, one history commit.
  const change = registry.buildChange(
    "convert-text-to-curves",
    { document, selectedIds },
    { converted },
  );

  if (!change) return false;

  session.documentStore.getState().applyChange(change, "متن به منحنی تبدیل شد");

  session.editorStore
    .getState()
    .selectItems(selectedIds, "replace", { styleOwnerId });

  session.editorStore.getState().setActiveTool("select");

  return true;
}

export function canWeldSelectedItems(session: SketchSession): boolean {
  if (session.textEdit.getSnapshot()) {
    return false;
  }

  const document = session.documentStore.getState().getDocument();

  const selectedIds = session.editorStore.getState().selectedIds;

  return registry.canExecute("weld", {
    document,
    selectedIds,
  });
}

export async function weldSelectedItems(
  session: SketchSession,
): Promise<boolean> {
  if (!canWeldSelectedItems(session)) {
    return false;
  }

  const document = session.documentStore.getState().getDocument();

  const editor = session.editorStore.getState();

  const selectedIds = [...editor.selectedIds];

  const styleOwnerId = editor.selectionStyleOwnerId;

  const result = await weldWithDesignNext(document, selectedIds, styleOwnerId);

  if (!result) {
    return false;
  }

  const currentDocument = session.documentStore.getState().getDocument();

  const currentSelection = session.editorStore.getState().selectedIds;

  if (
    currentDocument !== document ||
    session.textEdit.getSnapshot() ||
    session.editorStore.getState().selectionStyleOwnerId !== styleOwnerId ||
    currentSelection.length !== selectedIds.length ||
    currentSelection.some((id, index) => id !== selectedIds[index])
  ) {
    return false;
  }

  const change = registry.buildChange(
    "weld",
    {
      document,
      selectedIds,
    },
    result,
  );

  if (!change) {
    return false;
  }

  session.documentStore.getState().applyChange(change, "اشکال ادغام شدند");

  session.editorStore.getState().selectItems([result.item.id], "replace");

  return true;
}

export function getSelectedBreakApartTarget(session: SketchSession) {
  if (session.textEdit.getSnapshot()) return null;

  return getBreakApartTarget({
    document: session.documentStore.getState().getDocument(),
    selectedIds: session.editorStore.getState().selectedIds,
  });
}

export async function breakApartSelectedItems(
  session: SketchSession,
  prepared?: {
    target: ReturnType<typeof getSelectedBreakApartTarget>;
    parts: Awaited<ReturnType<typeof breakApartWithDesignNext>>;
  },
): Promise<boolean> {
  const document = session.documentStore.getState().getDocument();

  const selectedIds = [...session.editorStore.getState().selectedIds];

  const target = getSelectedBreakApartTarget(session);

  if (!target) return false;

  const parts =
    prepared?.target === target
      ? prepared.parts
      : await breakApartWithDesignNext(target);

  if (parts.length < 2) return false;

  const currentTarget = getSelectedBreakApartTarget(session);

  if (
    session.documentStore.getState().getDocument() !== document ||
    currentTarget !== target
  ) {
    return false;
  }

  const change = registry.buildChange(
    "break-apart",
    { document, selectedIds },
    {
      sourceId: target.id,
      parts,
    },
  );

  if (!change) return false;

  session.documentStore.getState().applyChange(change, "اجزای شکل جدا شدند");

  session.editorStore.getState().selectItems([parts[0].id], "replace");

  return true;
}

export function canConvertSelectedOutline(session: SketchSession): boolean {
  if (session.textEdit.getSnapshot()) {
    return false;
  }

  return (
    getOutlineTargets(
      session.documentStore.getState().getDocument(),
      session.editorStore.getState().selectedIds,
    ).length > 0
  );
}

export async function convertSelectedOutline(
  session: SketchSession,
): Promise<boolean> {
  if (!canConvertSelectedOutline(session)) {
    return false;
  }

  const document = session.documentStore.getState().getDocument();

  const selectedIds = [...session.editorStore.getState().selectedIds];

  const result = await convertOutlineWithDesignNext(document, selectedIds);

  if (!result) return false;

  const currentSelection = session.editorStore.getState().selectedIds;

  if (
    session.documentStore.getState().getDocument() !== document ||
    session.textEdit.getSnapshot() ||
    currentSelection.length !== selectedIds.length ||
    currentSelection.some((id, index) => id !== selectedIds[index])
  ) {
    return false;
  }

  session.documentStore.getState().applyChange(
    {
      add: result.add,
      update: result.update,
    },
    "حاشیه به شکل تبدیل شد",
  );

  session.editorStore.getState().selectItems(result.selectedIds, "replace", {
    styleOwnerId: result.update[result.update.length - 1]?.id,
  });

  return true;
}
