import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";

import type { ItemDefinition } from "../../registry/ItemRegistry.types";
import { createDefaultShapeAppearance } from "@/modules/dashboard/sketch/items/defaultShapeAppearance";

export const ellipseDefinition: ItemDefinition<"ellipse"> = {
  type: "ellipse",

  label: "بیضی",

  create: ({ id, center, size }) => {
    const width = size?.width ?? 100;
    const height = size?.height ?? 100;

    if (
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0
    ) {
      throw new Error("Ellipse dimensions must be finite and positive");
    }

    return {
      id,
      type: "ellipse",
      name: "بیضی",
      visible: true,

      size: {
        width,
        height,
      },

      transform: {
        ...IDENTITY_MATRIX,
        e: center.x - width / 2,
        f: center.y - height / 2,
      },

      ...createDefaultShapeAppearance(),
    };
  },
};
