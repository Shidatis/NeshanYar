import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { deleteSelectionOperation } from "@/modules/dashboard/sketch/operations/delete-selection/definition";

import { createResizeSelectionOperation } from "@/modules/dashboard/sketch/operations/resize-selection/definition";

import {
  createOperationRegistry,
  type OperationRegistry,
} from "@/modules/dashboard/sketch/registry";

export function createSketchOperationRegistry(): OperationRegistry {
  return createOperationRegistry([
    deleteSelectionOperation,
    createResizeSelectionOperation(resolveSketchGeometryBounds),
  ]);
}
