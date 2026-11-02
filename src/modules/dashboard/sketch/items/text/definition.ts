import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";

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

      fontFamily: "sans-serif",
      fontSize: 32,
      letterSpacing: 0,

      transform: {
        ...IDENTITY_MATRIX,
        e: center.x,
        f: center.y,
      },

      fill: "#111",
      stroke: null,
    };
  },
};
