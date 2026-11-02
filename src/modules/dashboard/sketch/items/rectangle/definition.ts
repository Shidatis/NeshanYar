import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";

import type { ItemDefinition } from "@/modules/dashboard/sketch/registry/ItemRegistry.types";
import { createDefaultShapeAppearance } from "@/modules/dashboard/sketch/items/defaultShapeAppearance";
export const rectangleDefinition: ItemDefinition<"rectangle"> = {
  type: "rectangle",

  label: "مستطیل",

  create: ({ id, center }) => {
    const width = 100;
    const height = 50;

    return {
      id,
      type: "rectangle",
      name: "مستطیل",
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
