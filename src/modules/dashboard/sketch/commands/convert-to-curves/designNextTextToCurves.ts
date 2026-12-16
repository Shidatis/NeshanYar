import { findMissingCharacters, fontCoverageMessage } from "../../domain/text/fontCoverage";
import { compoundTextPaths } from "./compoundTextPaths";
import type { EditableVectorItem, VectorPath } from "../../domain/documents";
import {
  getParagraphFrame,
  layoutText,
  TEXT_LINE_HEIGHT,
  type TextItem,
} from "../../domain/text/textMetrics";
import { loadDesignNextExport } from "../export/designNextRuntime";

/**
 * Stage 2 (Convert to Curves): adapter around the DesignNext text engine.
 *
 * No Sketch-side shaping / outline algorithm is used here. The geometry comes
 * from DesignNext render/designs-text.js convertSelectedTextToCurves, verbatim
 * in its pipeline:
 *   textBoxToPaths(box, { scaleToCorel: false, origin: "box", joiningClusters: true })
 *   -> usableCurvePaths -> transformTextPathsToVisualGeometry -> buildCurvesSvgFromPaths
 * (DesignVector.textBoxToWeldedPath: HarfBuzz shaping, OpenType outlines, BiDi /
 * script runs, advances, kerning, baselines, right alignment, joining clusters,
 * per-character colours, multiline, paragraph wrapping / overflow hiding).
 * Only the editor side of that DesignNext function (DOM box mutation, history)
 * is replaced by the Sketch Operation `convert-text-to-curves`.
 *
 * Box mapping (Sketch text local space -> DesignNext text box, origin "box"):
 * - DesignNext boxes carry the text content inset (textBoxContentInset,
 *   padding + border) on BOTH modes; Sketch artistic text has none, so the
 *   artistic natural frame is the Sketch measured content plus 2 x inset (as
 *   DesignNext fitBoxToText sizes its box) and the result is shifted by
 *   -inset. Paragraph frames are identical (Sketch already applies the inset).
 * - textScaleX/Y = 1: Sketch keeps every scale / rotation / flip in
 *   item.transform, which the converted item keeps unchanged.
 */

type DesignNextTextBox = {
  id: string;
  kind: "text";
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  textBaseWidth: number;
  textBaseHeight: number;
  textScaleX: 1;
  textScaleY: 1;
  textMode: "artistic" | "paragraph";
  fontFamily: string;
  fontSize: number;
  letterSpacing: number;
  fill: string;
  charFills: (string | null)[] | null;
  stroke: string;
  strokeWidth: number;
  rotation: 0;
};

type DesignNextCurvePath = { d: string; fill?: string; role?: string };

type DesignNextTextApi = {
  textBoxToPaths(
    box: DesignNextTextBox,
    options: Record<string, unknown>,
  ): Promise<{ paths?: DesignNextCurvePath[]; warnings?: string[] }>;
  usableCurvePaths(result: unknown): DesignNextCurvePath[];
  transformTextPathsToVisualGeometry(
    box: DesignNextTextBox,
    paths: DesignNextCurvePath[],
  ): DesignNextCurvePath[];
  buildCurvesSvgFromPaths(
    width: number,
    height: number,
    paths: DesignNextCurvePath[],
  ): {
    viewBox: { x: number; y: number; width: number; height: number };
    markup: string;
  };
};

export type DesignNextTextInset = { x: number; y: number };

/** Pure mapping, unit-tested. */
export function toDesignNextTextBox(
  item: TextItem,
  inset: DesignNextTextInset,
): { box: DesignNextTextBox; offset: { x: number; y: number } } {
  const layout = layoutText(item);
  const frame = getParagraphFrame(item);
  const width = frame ? frame.width : layout.width + inset.x * 2;
  const height = frame ? frame.height : layout.height + inset.y * 2;

  return {
    box: {
      id: item.id,
      kind: "text",
      text: item.text,
      x: 0,
      y: 0,
      width,
      height,
      textBaseWidth: width,
      textBaseHeight: height,
      textScaleX: 1,
      textScaleY: 1,
      textMode: frame ? "paragraph" : "artistic",
      fontFamily: item.fontFamily,
      fontSize: item.fontSize,
      letterSpacing: item.letterSpacing,
      // "none" survives DesignVector.normalizeHexColor and maps back to null.
      fill: item.fill ?? "none",
      charFills: item.charFills ? [...item.charFills] : null,
      stroke: item.stroke?.color ?? "none",
      strokeWidth: item.stroke?.width ?? 0,
      rotation: 0,
    },
    // y is refined to the canvas baseline once the font is loaded.
    offset: frame ? { x: 0, y: 0 } : { x: -inset.x, y: -inset.y },
  };
}

export async function registerSketchFont(
  runtime: Awaited<ReturnType<typeof loadDesignNextExport>>,
  family: string,
): Promise<void> {
  // Use the very font file the canvas renders (CSS @font-face), as the
  // Stage 1 export did; DesignNext FONT_URLS is its own fallback.
  try {
    const { loadFont } = await import("../../domain/text/curves/fontLoader");
    const font = await loadFont(family);
    runtime.DesignVector.registerCustomFont(family, font.buffer);
  } catch {
    if (!runtime.DesignVector.FONT_URLS?.[family]) {
      throw new Error(`فایل فونت «${family}» برای تبدیل به منحنی یافت نشد.`);
    }
  }
}

export async function designNextTextToVectorItem(
  item: TextItem,
): Promise<EditableVectorItem> {
  if (!item.text.trim()) {
    throw new Error("متن خالی را نمی‌توان به منحنی تبدیل کرد.");
  }

  const [{ loadOpenType, loadHarfBuzz }, runtime] = await Promise.all([
    import("../../domain/text/curves/vectorRuntime"),
    loadDesignNextExport(),
  ]);
  await Promise.all([loadOpenType(), loadHarfBuzz()]);
  await registerSketchFont(runtime, item.fontFamily);
  const font = await runtime.DesignVector.loadFont(item.fontFamily);
  const missing = findMissingCharacters(item.text, font);
  if (missing.length) throw new Error(fontCoverageMessage(item.fontFamily, missing));
  // Stage 5: the box is sized by DesignNext measureTextSync (main.js
  // measureTextBox), like the canvas text: wait for that measurement.
  const { whenDesignNextTextFontReady } =
    await import("./designNextTextLayout");
  await whenDesignNextTextFontReady(item.fontFamily);

  const color = runtime.DesignColor.create({ state: { CSS_PPI: 96 } });
  const boxHelpers = runtime.DesignBoxes.create({ state: { CSS_PPI: 96 } });
  const state = { CSS_PPI: 96 };
  const view = runtime.DesignView.create({ state });

  const paint = runtime.DesignPaint.create({
    state,
    normalizeFillHex: color.normalizeFillHex,
    rgbToHex: color.rgbToHex,
    svgUserStrokeToCanvasPx: view.svgUserStrokeToCanvasPx,
    canvasStrokeToSvgUserUnits: view.canvasStrokeToSvgUserUnits,
    roundSvgStrokeNumber: (value: number) => Number(value.toFixed(6)),
  });
  const text = runtime.DesignText.create({
    state: { CSS_PPI: 96 },
    escapeXml: boxHelpers.escapeXml,
    normalizeFillHex: color.normalizeFillHex,
    isInvisibleFrameRect: paint.isInvisibleFrameRect,
  }) as unknown as DesignNextTextApi;

  const { box, offset } = toDesignNextTextBox(
    item,
    runtime.DesignVector.textBoxContentInset(),
  );

  const result = await text.textBoxToPaths(box, {
    scaleToCorel: false,
    origin: "box",
    joiningClusters: true,
  });
  // Missing glyphs / incomplete shaping must not silently replace the text.
  const warnings = result.warnings?.filter((warning) => warning.trim());
  if (warnings?.length) {
    throw new Error(warnings.join("\n"));
  }
  let paths = text.transformTextPathsToVisualGeometry(
    box,
    text.usableCurvePaths(result),
  );

  if (!paths.length) {
    throw new Error("مسیر منحنی ساخته نشد.");
  }

  // Baseline placement: DesignNext cssLineBaseline (geometry/designs-vector.js)
  // uses the unrounded font metrics, while the Sketch canvas (like the
  // DesignNext DOM text box) uses the CSS line box (floored half-leading,
  // browser font metrics). Map DesignNext line 0 onto the canvas baseline so
  // the converted glyphs keep their exact on-canvas position. Only the
  // placement of the DesignNext result changes, never its geometry.
  const layout = layoutText(item);
  const firstLine = layout.entries[0];
  if (font && firstLine) {
    const upm = Math.max(1, Number(font.unitsPerEm) || 1000);
    const ascent = (Number(font.ascender) / upm) * item.fontSize;
    const descent = Math.abs(Number(font.descender) / upm) * item.fontSize;
    const lineHeight = item.fontSize * TEXT_LINE_HEIGHT;
    const designNextBaseline =
      runtime.DesignVector.textBoxContentInset().y +
      (lineHeight - (ascent + descent)) / 2 +
      ascent;
    offset.y = firstLine.baseline - designNextBaseline;
  }

  if (offset.x || offset.y) {
    const transformPath = (
      window as unknown as {
        DesignGeometry: {
          transformPath(d: string, o: Record<string, number>): string;
        };
      }
    ).DesignGeometry.transformPath;
    paths = paths.map((path) => ({
      ...path,
      d: transformPath(path.d, { translateX: offset.x, translateY: offset.y }),
    }));
  }

  const frame = getParagraphFrame(item);
  paths = compoundTextPaths(paths);
  const parsed = text.buildCurvesSvgFromPaths(
    frame ? frame.width : layout.width,
    frame ? frame.height : layout.height,
    paths,
  );
  const vectorPaths: VectorPath[] = paths.map((path) => ({
    d: path.d,

    fill: !path.fill || path.fill === "none" ? null : path.fill,

    fillRule: "nonzero",

    role: path.role === "body" || path.role === "dot" ? path.role : undefined,
  }));

  return {
    id: item.id,
    type: "svg",
    name: item.name,
    visible: item.visible,
    parentId: item.parentId,
    rotationDegrees: item.rotationDegrees,
    transform: { ...item.transform },
    markup: parsed.markup,
    fill: item.fill,
    stroke: item.stroke ? { ...item.stroke } : null,
    textGradient: item.charFills?.some(Boolean) ? undefined : item.textGradient,
    vectorPaths,
    // Sketch paints paragraph text clipped to its frame; keep that clip so the
    // converted object looks the same (DesignNext export intersects it).
    clipFrame: frame ? { width: frame.width, height: frame.height } : null,
    geometryPaths: frame ? undefined : vectorPaths.map((path) => path.d),
    viewBox: { ...parsed.viewBox },
    convertedFromText: true,
  };
}
