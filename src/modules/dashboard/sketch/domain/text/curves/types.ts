export type ShapingDirection = "rtl" | "ltr";

export type ShapingOptions = {
  script: string;
  direction: ShapingDirection;
  language: string;
};

export type ShapedGlyph = {
  glyphId: number;
  cluster: number;

  xAdvance: number;
  yAdvance: number;

  xOffset: number;
  yOffset: number;

  missing: boolean;
};

type HbResource = {
  ptr: number;
  destroy(): void;
};

type HbFont = HbResource & {
  setScale(x: number, y: number): void;
};

type HbGlyph = {
  g: number;
  cl: number;
  ax: number;
  ay: number;
  dx: number;
  dy: number;
};

type HbBuffer = HbResource & {
  addText(text: string): void;
  setScript(script: string): void;
  setDirection(direction: string): void;
  setLanguage(language: string): void;
  json(): HbGlyph[];
};

export type HarfBuzzApi = {
  createBlob(bytes: Uint8Array): HbResource;

  createFace(blob: HbResource, index: number): HbResource;

  createFont(face: HbResource): HbFont;

  createBuffer(): HbBuffer;

  shape(font: HbFont, buffer: HbBuffer): void;
};
