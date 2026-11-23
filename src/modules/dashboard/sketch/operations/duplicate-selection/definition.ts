import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  expandGroupSelection,
  getSelectionRoots,
} from "@/modules/dashboard/sketch/domain/groups/groupTree";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

interface DuplicatePayload {
  /** One new ID for each copied item, in document order. */
  ids: string[];
  dx: number;
  dy: number;
}

function isDuplicatePayload(value: unknown): value is DuplicatePayload {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<DuplicatePayload>;

  return (
    Array.isArray(data.ids) &&
    data.ids.every((id) => typeof id === "string" && id.trim().length > 0) &&
    typeof data.dx === "number" &&
    typeof data.dy === "number" &&
    Number.isFinite(data.dx) &&
    Number.isFinite(data.dy)
  );
}

function getItemsToDuplicate(context: OperationContext): SketchItem[] {
  const roots = getSelectionRoots(context.document.items, context.selectedIds);

  if (roots.length === 0) return [];

  const ids = new Set(
    expandGroupSelection(
      context.document.items,
      roots.map((item) => item.id),
    ),
  );

  return context.document.items.filter((item) => ids.has(item.id));
}

function buildDuplicateChange(
  context: OperationContext,
  payload: unknown,
): SketchDocumentChange | null {
  if (!isDuplicatePayload(payload)) return null;

  const items = context.document.items;
  const originals = getItemsToDuplicate(context);

  if (originals.length === 0 || payload.ids.length !== originals.length) {
    return null;
  }

  const existingIds = new Set(items.map((item) => item.id));
  const newIds = new Set(payload.ids);

  if (
    newIds.size !== payload.ids.length ||
    payload.ids.some((id) => existingIds.has(id))
  ) {
    return null;
  }

  const idMap = new Map(
    originals.map((item, index) => [item.id, payload.ids[index]] as const),
  );

  const copies = originals.map((item) => {
    const copy: SketchItem = structuredClone(item);

    copy.id = idMap.get(item.id)!;
    copy.name = item.name ? `${item.name} Copy` : undefined;

    // Preserve existing hierarchy outside the copied subtree.
    // Remap only references to copied parents.
    copy.parentId =
      (item.parentId != null ? idMap.get(item.parentId) : undefined) ??
      item.parentId ??
      null;

    // E-44: group containers do not transform children.
    // Translate the actual renderable items only.
    if (copy.type !== "group") {
      copy.transform.e += payload.dx;
      copy.transform.f += payload.dy;
    }

    return copy;
  });

  const sourceIds = new Set(originals.map((item) => item.id));

  // Place the duplicated block immediately above the
  // uppermost original, preserving internal document order.
  const highestIndex = Math.max(
    ...items.map((item, index) => (sourceIds.has(item.id) ? index : -1)),
  );

  const order = [
    ...items.slice(0, highestIndex + 1).map((item) => item.id),
    ...copies.map((item) => item.id),
    ...items.slice(highestIndex + 1).map((item) => item.id),
  ];

  return {
    add: copies.map((item) => ({ item })),
    reorder: order,
  };
}

export const duplicateSelectionOperation: OperationDefinition = {
  id: "duplicate-selection",
  label: "تکثیر انتخاب‌ها",

  canExecute(context) {
    return getItemsToDuplicate(context).length > 0;
  },

  buildChange(context, payload) {
    return buildDuplicateChange(context, payload);
  },
};
