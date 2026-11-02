import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";

import type { ItemDefinition } from "../../registry/ItemRegistry.types";
import { createDefaultShapeAppearance } from "@/modules/dashboard/sketch/items/defaultShapeAppearance";
export const ellipseDefinition: ItemDefinition<"ellipse"> = {
  type: "ellipse",

  label: "بیضی",

  create: ({ id, center }) => {
    const width = 100;
    const height = 100;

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
