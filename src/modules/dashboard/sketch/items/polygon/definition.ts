import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";

import type {
  ItemDefinition,
  CreateItemContext,
} from "@/modules/dashboard/sketch/registry/ItemRegistry.types";

import type { PolygonItem } from "@/modules/dashboard/sketch/domain/documents";
import { createDefaultShapeAppearance } from "@/modules/dashboard/sketch/items/defaultShapeAppearance";

export function createPolygonItem(
  context: CreateItemContext,
  sides: number = 5,
): PolygonItem {
  if (!Number.isInteger(sides) || sides < 3) {
    throw new Error("Polygon must have at least 3 sides");
  }

  const width = context.size?.width ?? 100;
  const height = context.size?.height ?? 100;

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    throw new Error("Polygon dimensions must be finite and positive");
  }

  return {
    id: context.id,
    type: "polygon",
    name: sides === 3 ? "مثلث" : `${sides} ضلعی`,
    visible: true,

    sides,

    size: {
      width,
      height,
    },

    transform: {
      ...IDENTITY_MATRIX,
      e: context.center.x - width / 2,
      f: context.center.y - height / 2,
    },

    ...createDefaultShapeAppearance(),
  };
}

export const polygonDefinition: ItemDefinition<"polygon"> = {
  type: "polygon",
  label: "چندضلعی",

  create: (context) => {
    return createPolygonItem(context, 5);
  },
};
