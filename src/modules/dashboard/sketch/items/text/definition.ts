import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";
import { createDefaultTextAppearance } from "@/modules/dashboard/sketch/items/defaultTextAppearance";
import type { ItemDefinition } from "@/modules/dashboard/sketch/registry/ItemRegistry.types";

export const textDefinition: ItemDefinition<"text"> = {
  type: "text",

  label: "متن",

  create: ({ id, center }) => {
    return {
      id,
      type: "text",
      name: "متن",
      visible: true,

      text: "متن",

      mode: "artistic",

      // Stage 40-C: DesignNext defaults (new items only).
      letterSpacing: 0,

      transform: {
        ...IDENTITY_MATRIX,
        e: center.x,
        f: center.y,
      },

      ...createDefaultTextAppearance("artistic"),
    };
  },
};
