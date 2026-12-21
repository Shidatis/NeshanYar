import type { GlyphPathCommand, LoadedFont } from "./fontLoader";

import type { ShapedGlyph } from "./types";

export type GlyphOutline = {
  glyphId: number;
  cluster: number;

  x: number;
  y: number;

  d: string;
};

export type GlyphOutlineResult = {
  outlines: GlyphOutline[];

  advanceX: number;
  advanceY: number;
};

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    throw new Error("Invalid glyph coordinate.");
  }

  return String(Number(value.toFixed(6)));
}

export function otPathToD(commands: GlyphPathCommand[]): string {
  const n = formatNumber;

  return commands
    .map((command) => {
      switch (command.type) {
        case "M":
        case "L":
          return `${command.type}${n(command.x)} ${n(command.y)}`;

        case "Q":
          return [
            "Q",
            n(command.x1),
            n(command.y1),
            n(command.x),
            n(command.y),
          ].join(" ");

        case "C":
          return [
            "C",
            n(command.x1),
            n(command.y1),
            n(command.x2),
            n(command.y2),
            n(command.x),
            n(command.y),
          ].join(" ");

        case "Z":
          return "Z";

        default:
          throw new Error("Unsupported glyph path command.");
      }
    })
    .join(" ");
}

export function outlinesFromGlyphRun(
  loadedFont: LoadedFont,
  glyphs: ShapedGlyph[],
  fontSize: number,
  originX = 0,
  baselineY = 0,
): GlyphOutlineResult {
  const outlines: GlyphOutline[] = [];

  let penX = originX;
  let penY = baselineY;

  for (const shaped of glyphs) {
    if (
      shaped.missing ||
      shaped.glyphId <= 0 ||
      // Lazy glyph storage counts only materialized glyphs.
      shaped.glyphId >= (loadedFont.font.numGlyphs ?? loadedFont.font.glyphs.length)
    ) {
      throw new Error(`Invalid glyph: ${shaped.glyphId}`);
    }

    const glyph = loadedFont.font.glyphs.get(shaped.glyphId);

    const x = penX + shaped.xOffset;
    const y = penY + shaped.yOffset;

    const path = glyph.getPath(x, y, fontSize);

    const d = otPathToD(path.commands);

    if (d.length > 0) {
      outlines.push({
        glyphId: shaped.glyphId,
        cluster: shaped.cluster,

        x,
        y,

        d,
      });
    }

    penX += shaped.xAdvance;
    penY += shaped.yAdvance;
  }

  return {
    outlines,

    advanceX: penX - originX,
    advanceY: penY - baselineY,
  };
}
