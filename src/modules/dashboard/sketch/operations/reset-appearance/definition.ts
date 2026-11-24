import { isEditableVectorItem } from "@/modules/dashboard/sketch/domain/documents";
import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";
import type { Stroke } from "@/modules/dashboard/sketch/domain/documents/appearance";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

import { createDefaultShapeAppearance } from "@/modules/dashboard/sketch/items/defaultShapeAppearance";
import { createDefaultTextAppearance } from "@/modules/dashboard/sketch/items/defaultTextAppearance";

import {
  isAppearanceEditable,
  sameColor,
  validateAppearanceTargets,
} from "@/modules/dashboard/sketch/operations/set-item-appearance/definition";

function sameStroke(current: Stroke | null, defaults: Stroke | null): boolean {
  if (!current || !defaults) {
    return current === defaults;
  }

  return (
    sameColor(current.color, defaults.color) &&
    current.width === defaults.width &&
    current.join === defaults.join &&
    current.miterLimit === defaults.miterLimit &&
    current.position === defaults.position &&
    current.mode === defaults.mode
  );
}

function resetItemAppearance(item: SketchItem): SketchItem | null {
  if (!isAppearanceEditable(item)) {
    return null;
  }

if (isEditableVectorItem(item)) {
  const defaults = createDefaultShapeAppearance();

  const unchanged =
    sameColor(item.fill, defaults.fill) &&
    sameStroke(item.stroke, defaults.stroke) &&
    item.vectorPaths.every((path) =>
      sameColor(path.fill, defaults.fill),
    );

  if (unchanged) return null;

  return {
    ...item,
    ...defaults,

    vectorPaths: item.vectorPaths.map((path) => ({
      ...path,
      fill: defaults.fill,
    })),
  };
}

  if (item.type === "text") {
    const defaults = createDefaultTextAppearance(item.mode);

    const unchanged =
      sameColor(item.fill, defaults.fill) &&
      sameStroke(item.stroke, defaults.stroke) &&
      item.fontFamily === defaults.fontFamily &&
      item.fontSize === defaults.fontSize &&
      item.charFills == null;

    return unchanged ? null : { ...item, ...defaults };
  }

  const defaults = createDefaultShapeAppearance();

  const unchanged =
    sameColor(item.fill, defaults.fill) &&
    sameStroke(item.stroke, defaults.stroke);

  return unchanged ? null : { ...item, ...defaults };
}

function buildUpdates(context: OperationContext): SketchItem[] {
  const { document, selectedIds } = context;

  if (validateAppearanceTargets(document.items, selectedIds) !== "ok") {
    return [];
  }

  const selected = new Set(selectedIds);
  const updates: SketchItem[] = [];

  for (const item of document.items) {
    if (!selected.has(item.id)) continue;

    const next = resetItemAppearance(item);

    if (next) {
      updates.push(next);
    }
  }

  return updates;
}

export const resetAppearanceOperation: OperationDefinition = {
  id: "reset-appearance",

  label: "بازنشانی ظاهر",

  canExecute(context) {
    return buildUpdates(context).length > 0;
  },

  buildChange(context) {
    const updates = buildUpdates(context);

    return updates.length > 0 ? { update: updates } : null;
  },
};
