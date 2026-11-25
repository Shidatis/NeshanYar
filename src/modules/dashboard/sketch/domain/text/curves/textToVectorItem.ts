import type {
  TextItem,
  EditableVectorItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { createTextOutlines } from "./textOutlines";
import { textOutlinesToSvg } from "./textToSvg";

export async function textToVectorItem(
  item: TextItem,
): Promise<EditableVectorItem> {
  const outlines = await createTextOutlines(item);

  if (!outlines.outlines.length) {
    throw new Error("متن فاقد مسیر هندسی قابل تبدیل است.");
  }

  const result = textOutlinesToSvg(item, outlines);

  return {
    id: item.id,

    type: "svg",

    name: item.name,
    visible: item.visible,

    parentId: item.parentId,

    rotationDegrees: item.rotationDegrees,

    transform: {
      ...item.transform,
    },

    markup: result.svg,
fill: item.fill,

stroke: item.stroke
  ? { ...item.stroke }
  : null,

vectorPaths: outlines.outlines.map((glyph) => ({
  d: glyph.d,
  fill: glyph.fill,
})),

clipFrame: outlines.frame
  ? {
      width: outlines.frame.width,
      height: outlines.frame.height,
    }
  : null,
    geometryPaths: outlines.frame
      ? undefined
      : outlines.outlines.map((glyph) => glyph.d),

    viewBox: {
      ...result.viewBox,
    },
  };
}
