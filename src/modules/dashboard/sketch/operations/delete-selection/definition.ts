import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";

function getSelectedExistingIds(context: OperationContext): string[] {
  const selected = new Set(context.selectedIds);

  return context.document.items
    .filter((item) => selected.has(item.id))
    .map((item) => item.id);
}

export const deleteSelectionOperation: OperationDefinition = {
  id: "delete-selection",
  label: "حذف انتخاب‌ها",

  canExecute: (context) => {
    return getSelectedExistingIds(context).length > 0;
  },

  buildChange: (context) => {
    const ids = getSelectedExistingIds(context);

    if (ids.length === 0) {
      return null;
    }

    return {
      remove: ids,
    };
  },
};
