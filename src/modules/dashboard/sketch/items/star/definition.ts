import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";

import type { ItemDefinition } from "@/modules/dashboard/sketch/registry/ItemRegistry.types";
import { createDefaultShapeAppearance } from "@/modules/dashboard/sketch/items/defaultShapeAppearance";

export const starDefinition: ItemDefinition<"star"> = {
  type: "star",
  label: "ستاره",

  create: ({ id, center, size }) => {
    const width = size?.width ?? 100;
    const height = size?.height ?? 100;

    if (
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0
    ) {
      throw new Error("Star dimensions must be finite and positive");
    }

    return {
      id,
      type: "star",
      name: "ستاره",
      visible: true,

      size: {
        width,
        height,
      },

      points: 5,

      innerRatio: 0.382,

      transform: {
        ...IDENTITY_MATRIX,
        e: center.x - width / 2,
        f: center.y - height / 2,
      },

      ...createDefaultShapeAppearance(),
    };
  },
};
