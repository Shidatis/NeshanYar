import type {
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";
import { nextGroupName } from "../../domain/groups/groupNames";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";
import {
  expandGroupSelection,
  getSelectionRoots,
} from "@/modules/dashboard/sketch/domain/groups/groupTree";

function buildGroupChange(
  context: OperationContext,
  payload: unknown,
): SketchDocumentChange | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const groupId = (payload as { groupId?: unknown }).groupId;

  if (typeof groupId !== "string" || !groupId.trim()) {
    return null;
  }

  const items = context.document.items;

  if (items.some((item) => item.id === groupId)) {
    return null;
  }

  const roots = getSelectionRoots(items, context.selectedIds);

  if (roots.length < 2) return null;

  const parentId = roots[0].parentId ?? null;

  // Until cross-parent regrouping is implemented,
  // never silently change an existing hierarchy.
  if (
    roots.some(
      (item) => (item.parentId ?? null) !== parentId || item.visible === false,
    )
  ) {
    return null;
  }

  const rootIds = new Set(roots.map((item) => item.id));

  const movingIds = new Set(expandGroupSelection(items, [...rootIds]));

  const moving = items.filter((item) => movingIds.has(item.id));

  const remaining = items.filter((item) => !movingIds.has(item.id));

  const highestIndex = Math.max(
    ...items.map((item, index) => (rootIds.has(item.id) ? index : -1)),
  );

  const beforeHighest = items
    .slice(0, highestIndex + 1)
    .filter((item) => !movingIds.has(item.id)).length;

  const group: SketchItem = {
    id: groupId,
    type: "group",
    name: nextGroupName(items),
    visible: true,
    parentId,
    transform: { ...IDENTITY_MATRIX },
  };

  const additions = [{ item: group }];

  const updates: SketchItem[] = roots.map((item) => ({
    ...item,
    parentId: groupId,
  }));

  const order = [
    ...remaining.slice(0, beforeHighest).map((item) => item.id),
    ...moving.map((item) => item.id),
    groupId,
    ...remaining.slice(beforeHighest).map((item) => item.id),
  ];

  return {
    add: additions,
    update: updates,
    reorder: order,
  };
}

// Temporary product switch: preserve the implementation and existing groups.
export const GROUP_CREATION_ENABLED = false;

export const groupSelectionOperation: OperationDefinition = {
  id: "group-selection",
  label: "گروه‌بندی",

  canExecute(context, payload) {
    return (
      GROUP_CREATION_ENABLED && buildGroupChange(context, payload) !== null
    );
  },

  buildChange(context, payload) {
    return GROUP_CREATION_ENABLED ? buildGroupChange(context, payload) : null;
  },
};
