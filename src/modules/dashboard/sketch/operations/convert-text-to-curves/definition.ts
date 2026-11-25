import {
  isEditableVectorItem,
  type EditableVectorItem,
  type SketchDocumentChange,
  type SketchItem,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

/**
 * Stage 2 Convert to Curves: one history commit that replaces each selected
 * text item with its DesignNext curves (computed asynchronously beforehand by
 * commands/convert-to-curves/designNextTextToCurves). The converted item keeps
 * the text item's id, layer index, parent, visibility and transform, so the
 * selection stays valid and Undo restores the original text exactly.
 */
export interface ConvertTextToCurvesPayload {
  readonly converted: readonly EditableVectorItem[];
}

export function getConvertibleTextItems(
  context: OperationContext,
): TextItem[] {
  const selected = new Set(context.selectedIds);

  return context.document.items.filter(
    (item): item is TextItem =>
      item.type === "text" && selected.has(item.id) && !!item.text.trim(),
  );
}

function isPayload(value: unknown): value is ConvertTextToCurvesPayload {
  return (
    !!value &&
    typeof value === "object" &&
    Array.isArray((value as ConvertTextToCurvesPayload).converted) &&
    (value as ConvertTextToCurvesPayload).converted.every(
      (item) => !!item && isEditableVectorItem(item as SketchItem),
    )
  );
}

function buildChange(
  context: OperationContext,
  payload: unknown,
): SketchDocumentChange | null {
  if (!isPayload(payload) || !payload.converted.length) return null;

  const targets = new Map(
    getConvertibleTextItems(context).map((item) => [item.id, item]),
  );
  const ids = payload.converted.map((item) => item.id);

  if (
    new Set(ids).size !== ids.length ||
    ids.some((id) => !targets.has(id))
  ) {
    return null;
  }

  const items = context.document.items;

  return {
    remove: ids,
    // Ascending original indices: after the removals each insertion restores
    // its item to the exact original layer position.
    add: payload.converted
      .map((item) => ({
        item,
        index: items.findIndex((candidate) => candidate.id === item.id),
      }))
      .sort((left, right) => left.index - right.index),
  };
}

export const convertTextToCurvesOperation: OperationDefinition = {
  id: "convert-text-to-curves",
  label: "تبدیل متن به منحنی",

  canExecute(context) {
    return getConvertibleTextItems(context).length > 0;
  },

  buildChange(context, payload) {
    return buildChange(context, payload);
  },
};
