import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";
import { expandGroupSelection } from "@/modules/dashboard/sketch/domain/groups/groupTree";

function getSelectedExistingIds(context: OperationContext): string[] {
  return expandGroupSelection(context.document.items, context.selectedIds);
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
