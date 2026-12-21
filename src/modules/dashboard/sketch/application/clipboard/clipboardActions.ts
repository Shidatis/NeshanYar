import { createSketchId } from "@/modules/dashboard/sketch/utils/createSketchId";
import type { Point } from "../../domain/documents";
import { getPasteTranslation } from "./pastePosition";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";

import { cloneItems } from "@/modules/dashboard/sketch/domain/documents/cloneItems";

import { expandGroupSelection, getSelectionRoots } from "@/modules/dashboard/sketch/domain/groups/groupTree";

import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

const COPY_OFFSET = 20;

const registry = createSketchOperationRegistry();

function getSelectedItems(session: SketchSession) {
  const document = session.documentStore.getState().getDocument();

  const selectedIds = session.editorStore.getState().selectedIds;

  const ids = new Set(expandGroupSelection(document.items, selectedIds));

  return document.items.filter((item) => ids.has(item.id));
}

export function copySketchSelection(session: SketchSession): boolean {
  if (session.textEdit.getSnapshot()) {
    return false;
  }

  const items = getSelectedItems(session);

  return session.clipboard.copy(items);
}

export function pasteSketchClipboard(session: SketchSession, target: Point): boolean {
  if (session.textEdit.getSnapshot()) {
    return false;
  }

  const originals = session.clipboard.read();

  if (originals.length === 0) {
    return false;
  }

  const translation = getPasteTranslation(originals, target);
  if (!translation) return false;

  const ids = originals.map(() => createSketchId());

  const copies = cloneItems(originals, ids, translation.x, translation.y);

  const store = session.documentStore.getState();
  const before = store.getDocument();

  store.applyChange(
    { add: copies.map((item) => ({ item })) },
    "از کلیپ‌بورد جایگذاری شد",
  );

  if (store.getDocument() === before) {
    return false;
  }

  session.editorStore.getState().selectItems(getSelectionRoots(copies, ids).map(item => item.id), "replace");

  return true;
}

export function duplicateSketchSelection(session: SketchSession): boolean {
  if (session.textEdit.getSnapshot()) {
    return false;
  }

  const document = session.documentStore.getState().getDocument();

  const originals = getSelectedItems(session);

  if (originals.length === 0) {
    return false;
  }

  const selectedIds = originals.map((item) => item.id);

  const ids = originals.map(() => createSketchId());

  const change = registry.buildChange(
    "duplicate-selection",
    { document, selectedIds },
    {
      ids,
      dx: COPY_OFFSET,
      dy: COPY_OFFSET,
    },
  );

  if (!change) {
    return false;
  }

  const store = session.documentStore.getState();

  store.applyChange(change, "اشکال انتخاب‌شده تکثیر شدند");

  if (store.getDocument() === document) {
    return false;
  }

  session.editorStore.getState().selectItems(getSelectionRoots(store.getDocument().items, ids).map(item => item.id), "replace");

  return true;
}
