import { IDENTITY_MATRIX } from "@/modules/dashboard/sketch/domain/documents";
import {
  TEXT_DEFAULT_FONT_FAMILY,
  TEXT_DEFAULT_FONT_SIZE,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";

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
      fontFamily: TEXT_DEFAULT_FONT_FAMILY,
      fontSize: TEXT_DEFAULT_FONT_SIZE,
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
