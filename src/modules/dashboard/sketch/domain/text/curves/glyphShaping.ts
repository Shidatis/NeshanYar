import { loadHarfBuzz } from "./vectorRuntime";

import type { LoadedFont } from "./fontLoader";

import type { HarfBuzzApi, ShapedGlyph, ShapingOptions } from "./types";

export async function shapeWithHarfBuzz(
  loadedFont: LoadedFont,
  text: string,
  options: ShapingOptions,
): Promise<ShapedGlyph[]> {
  if (!text.length) return [];

  const hb = (await loadHarfBuzz()) as HarfBuzzApi;

  let blob: ReturnType<HarfBuzzApi["createBlob"]> | null = null;
  let face: ReturnType<HarfBuzzApi["createFace"]> | null = null;
  let hbFont: ReturnType<HarfBuzzApi["createFont"]> | null = null;
  let buffer: ReturnType<HarfBuzzApi["createBuffer"]> | null = null;

  try {
    blob = hb.createBlob(new Uint8Array(loadedFont.buffer));

    face = hb.createFace(blob, 0);

    hbFont = hb.createFont(face);

    const upem = loadedFont.font.unitsPerEm;

    hbFont.setScale(upem, upem);

    buffer = hb.createBuffer();

    buffer.addText(text);
    buffer.setScript(options.script);
    buffer.setDirection(options.direction);
    buffer.setLanguage(options.language);

    hb.shape(hbFont, buffer);

    const result = buffer.json();

    if (!Array.isArray(result) || !result.length) {
      throw new Error("Invalid HarfBuzz shaping result.");
    }

    return result.map((item) => ({
      glyphId: item.g,
      cluster: item.cl,

      xAdvance: item.ax,
      yAdvance: item.ay,

      xOffset: item.dx,
      yOffset: item.dy,

      missing: item.g === 0,
    }));
  } finally {
    try {
      buffer?.destroy();
    } catch {}
    try {
      hbFont?.destroy();
    } catch {}
    try {
      face?.destroy();
    } catch {}
    try {
      blob?.destroy();
    } catch {}
  }
}

export function scaleHarfBuzzGlyphs(
  glyphs: ShapedGlyph[],
  unitsPerEm: number,
  fontSize: number,
  clusterStart = 0,
): ShapedGlyph[] {
  const scale = fontSize / unitsPerEm;

  return glyphs.map((glyph) => ({
    ...glyph,

    cluster: clusterStart + glyph.cluster,

    xAdvance: glyph.xAdvance * scale,
    yAdvance: -glyph.yAdvance * scale,

    xOffset: glyph.xOffset * scale,
    yOffset: -glyph.yOffset * scale,
  }));
}
