import { loadOpenType } from "./vectorRuntime";
import { resolveFontSource } from "./fontSource";

export type GlyphPathCommand =
  | { type: "M"; x: number; y: number }
  | { type: "L"; x: number; y: number }
  | {
      type: "C";
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      x: number;
      y: number;
    }
  | {
      type: "Q";
      x1: number;
      y1: number;
      x: number;
      y: number;
    }
  | { type: "Z" };

export type FontGlyph = {
  index: number;

  getPath(
    x: number,
    y: number,
    fontSize: number,
  ): {
    commands: GlyphPathCommand[];
  };
};

export type ParsedFont = {
  charToGlyphIndex?: (character: string) => number;
  unitsPerEm: number;
  ascender: number;
  descender: number;

  glyphs: {
    length: number;
    get(index: number): FontGlyph;
  };
};

export type LoadedFont = {
  family: string;
  url: string;
  buffer: ArrayBuffer;
  font: ParsedFont;
};

const fontCache = new Map<string, Promise<LoadedFont>>();
const loadedFonts = new Map<string, LoadedFont>();

export function getLoadedFont(fontFamily: string): LoadedFont | undefined {
  try {
    const family = fontFamily.trim();
    return loadedFonts.get(`${family}\0${resolveFontSource(family)}`);
  } catch {
    return undefined;
  }
}

async function fetchAndParseFont(
  family: string,
  url: string,
): Promise<LoadedFont> {
  const [opentype, response] = await Promise.all([loadOpenType(), fetch(url)]);

  if (!response.ok) {
    throw new Error(`دانلود فونت ناموفق بود (${response.status}): ${url}`);
  }

  const buffer = await response.arrayBuffer();

  const font = opentype.parse(buffer) as ParsedFont;

  if (
    !font?.glyphs ||
    !Number.isFinite(font.unitsPerEm) ||
    font.unitsPerEm <= 0
  ) {
    throw new Error(`پردازش فونت ناموفق بود: ${family}`);
  }

  return {
    family,
    url,
    buffer,
    font,
  };
}

export async function loadFont(fontFamily: string): Promise<LoadedFont> {
  const family = fontFamily.trim();
  const url = resolveFontSource(family);

  const key = `${family}\0${url}`;

  const cached = fontCache.get(key);

  if (cached) return cached;

  const promise = fetchAndParseFont(family, url).then((loaded) => {
    loadedFonts.set(key, loaded);
    return loaded;
  }).catch((error) => {
    fontCache.delete(key);
    throw error;
  });

  fontCache.set(key, promise);

  return promise;
}
