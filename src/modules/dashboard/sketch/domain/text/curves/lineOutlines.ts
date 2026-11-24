import type { LoadedFont } from "./fontLoader";
import type { ShapingDirection } from "./types";

import { resolveScriptRuns } from "./scriptRuns";

import { shapeWithHarfBuzz, scaleHarfBuzzGlyphs } from "./glyphShaping";

import { outlinesFromGlyphRun, type GlyphOutline } from "./glyphOutlines";

export type LineOutlineOptions = {
  text: string;
  fontSize: number;
  baselineY: number;

  anchorX: number;
  textAnchor: "start" | "middle" | "end";

  direction: ShapingDirection;

  clusterStart?: number;
};

export type LineOutlineResult = {
  outlines: GlyphOutline[];

  width: number;

  left: number;
  right: number;

  baselineY: number;
};

export async function createLineOutlines(
  loadedFont: LoadedFont,
  options: LineOutlineOptions,
): Promise<LineOutlineResult> {
  const {
    text,
    fontSize,
    baselineY,
    anchorX,
    textAnchor,
    direction,
    clusterStart = 0,
  } = options;

  const runs = resolveScriptRuns(text, direction);

  const shapedRuns = await Promise.all(
    runs.map(async (run) => {
      const shaped = await shapeWithHarfBuzz(loadedFont, run.text, {
        script: run.script,
        direction: run.direction,
        language: run.language,
      });

      const glyphs = scaleHarfBuzzGlyphs(
        shaped,
        loadedFont.font.unitsPerEm,
        fontSize,
        clusterStart + run.start,
      );

      const width = glyphs.reduce((sum, glyph) => sum + glyph.xAdvance, 0);

      return { glyphs, width };
    }),
  );

  const width = shapedRuns.reduce((sum, run) => sum + run.width, 0);

  let left = anchorX;

  if (textAnchor === "middle") {
    left -= width / 2;
  } else if (
    (textAnchor === "start" && direction === "rtl") ||
    (textAnchor === "end" && direction === "ltr")
  ) {
    left -= width;
  }

  const outlines: GlyphOutline[] = [];

  let penX = left;

  for (const run of shapedRuns) {
    const result = outlinesFromGlyphRun(
      loadedFont,
      run.glyphs,
      fontSize,
      penX,
      baselineY,
    );

    outlines.push(...result.outlines);

    penX += result.advanceX;
  }

  return {
    outlines,

    width,

    left,
    right: left + width,

    baselineY,
  };
}
