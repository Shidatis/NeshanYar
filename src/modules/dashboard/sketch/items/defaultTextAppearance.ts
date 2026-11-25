import type { SketchItem } from "@/modules/dashboard/sketch/domain/documents";

import {
  TEXT_DEFAULT_FONT_FAMILY,
  TEXT_ARTISTIC_FONT_SIZE,
  TEXT_PARAGRAPH_FONT_SIZE,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";

type TextItem = Extract<SketchItem, { type: "text" }>;

type TextAppearance = Pick<
  TextItem,
  "fill" | "stroke" | "fontFamily" | "fontSize" | "charFills"
>;

export function createDefaultTextAppearance(
  mode: TextItem["mode"] = "artistic",
): TextAppearance {
  return {
    fill: "#111",
    stroke: {
      color: "#111",
      width: 0.288,
      join: "miter",
      miterLimit: 4,
      position: "outside",
      mode: "hairline",
    },

    fontFamily: TEXT_DEFAULT_FONT_FAMILY,

    fontSize:
      mode === "paragraph" ? TEXT_PARAGRAPH_FONT_SIZE : TEXT_ARTISTIC_FONT_SIZE,

    charFills: null,
  };
}
