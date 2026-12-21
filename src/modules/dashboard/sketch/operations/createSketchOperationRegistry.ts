import { arrangeSelectionOperation } from "./arrange-selection/definition";
import { alignSelectionOperation } from "./align-selection/definition";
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
import { groupSelectionOperation } from "@/modules/dashboard/sketch/operations/group-selection/definition";
import { ungroupSelectionOperation } from "@/modules/dashboard/sketch/operations/ungroup-selection/definition";
// import { ungroupAllSelectionOperation } from "@/modules/dashboard/sketch/operations/ungroup-all-selection/definition";
import { mirrorSelectionOperation } from "@/modules/dashboard/sketch/operations/mirror-selection/definition";
import { resetAppearanceOperation } from "@/modules/dashboard/sketch/operations/reset-appearance/definition";
import { convertTextToCurvesOperation } from "@/modules/dashboard/sketch/operations/convert-text-to-curves/definition";
import { breakApartOperation } from "@/modules/dashboard/sketch/operations/break-apart/definition";
import { weldOperation } from "@/modules/dashboard/sketch/operations/weld";

export function createSketchOperationRegistry(): OperationRegistry {
  return createOperationRegistry([
    deleteSelectionOperation,
    createResizeSelectionOperation(resolveSketchGeometryBounds),
    moveSelectionOperation,
    alignSelectionOperation,
    rotateSelectionOperation,
    duplicateSelectionOperation,
    mirrorSelectionOperation,
    groupSelectionOperation,
    ungroupSelectionOperation,
    // ungroupAllSelectionOperation,
    setShapePropertyOperation,
    setItemVisibilityOperation,
    reorderItemsOperation,
    arrangeSelectionOperation,
    setItemNameOperation,
    setItemAppearanceOperation,
    resetAppearanceOperation,
    setTextPropertyOperation,
    convertTextToCurvesOperation,
    breakApartOperation,
    weldOperation,
  ]);
}
