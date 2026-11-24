import {
  layoutText,
  getParagraphFrame,
  resolveTextFontFamilyCss,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";

import { loadFont } from "./fontLoader";

import { createLineOutlines, type LineOutlineResult } from "./lineOutlines";

import type { GlyphOutline } from "./glyphOutlines";

export type StyledGlyphOutline = GlyphOutline & {
  fill: TextItem["fill"];
  stroke: TextItem["stroke"];
};

export type TextOutlineResult = {
  outlines: StyledGlyphOutline[];

  lines: LineOutlineResult[];

  width: number;
  height: number;

  overflow: boolean;

  frame: ReturnType<typeof getParagraphFrame>;
};

function resolveGlyphFill(item: TextItem, cluster: number): TextItem["fill"] {
  return item.charFills?.[cluster] ?? item.fill;
}

export async function createTextOutlines(
  item: TextItem,
): Promise<TextOutlineResult> {
  if (item.letterSpacing !== 0) {
    throw new Error("تبدیل متن دارای فاصله حروف سفارشی هنوز پشتیبانی نمی‌شود.");
  }

  const loadedFont = await loadFont(item.fontFamily);

  await document.fonts.load(
    `${item.fontSize}px ${resolveTextFontFamilyCss(item.fontFamily)}`,
    item.text,
  );

  const layout = layoutText(item);
  const frame = getParagraphFrame(item);

  const lines: LineOutlineResult[] = [];
  const outlines: StyledGlyphOutline[] = [];

  for (const line of layout.entries) {
    if (!line.visible) continue;

    const text = frame ? line.text.replace(/[ \t\u00a0]+$/, "") : line.text;

    if (!text.trim()) continue;

    const result = await createLineOutlines(loadedFont, {
      text,

      fontSize: item.fontSize,
      baselineY: line.baseline,

      anchorX: layout.anchorX,

      textAnchor: line.direction === "rtl" ? "start" : "end",

      direction: line.direction,

      clusterStart: line.start,
    });

    lines.push(result);

    outlines.push(
      ...result.outlines.map((glyph) => ({
        ...glyph,

        fill: resolveGlyphFill(item, glyph.cluster),

        stroke: item.stroke ? { ...item.stroke } : null,
      })),
    );
    console.log("Original fill:", item.fill);
    console.log("Original charFills:", item.charFills);
  }

  return {
    outlines,
    lines,

    width: layout.width,
    height: layout.height,

    overflow: layout.overflow,

    frame,
  };
}
