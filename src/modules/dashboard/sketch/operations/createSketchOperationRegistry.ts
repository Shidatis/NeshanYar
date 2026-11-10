import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { deleteSelectionOperation } from "@/modules/dashboard/sketch/operations/delete-selection/definition";

import { createResizeSelectionOperation } from "@/modules/dashboard/sketch/operations/resize-selection/definition";

import {
  createOperationRegistry,
  type OperationRegistry,
} from "@/modules/dashboard/sketch/registry";

import { moveSelectionOperation } from "@/modules/dashboard/sketch/operations/move-selection";
import { rotateSelectionOperation } from "@/modules/dashboard/sketch/operations/rotate-selection/definition";
import { duplicateSelectionOperation } from "@/modules/dashboard/sketch/operations/duplicate-selection";
import { setShapePropertyOperation } from "@/modules/dashboard/sketch/operations/set-shape-property/definition";
import { setItemVisibilityOperation } from "@/modules/dashboard/sketch/operations/set-item-visibility/definition";
import { reorderItemsOperation } from "@/modules/dashboard/sketch/operations/reorder-items/definition";
import { setItemNameOperation } from "@/modules/dashboard/sketch/operations/set-item-name/definition";
import { setItemAppearanceOperation } from "@/modules/dashboard/sketch/operations/set-item-appearance/definition";
import { setTextPropertyOperation } from "@/modules/dashboard/sketch/operations/set-text-property/definition";
export function createSketchOperationRegistry(): OperationRegistry {
  return createOperationRegistry([
    deleteSelectionOperation,
    createResizeSelectionOperation(resolveSketchGeometryBounds),
    moveSelectionOperation,
    rotateSelectionOperation,
    duplicateSelectionOperation,
    setShapePropertyOperation,
    setItemVisibilityOperation,
    reorderItemsOperation,
    setItemNameOperation,
    setItemAppearanceOperation,
    setTextPropertyOperation,
  ]);
}
