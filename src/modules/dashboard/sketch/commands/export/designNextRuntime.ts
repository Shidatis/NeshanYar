import type { NestingRuntime } from "./prepareNestingPaths";
import { loadScript } from "../../domain/text/curves/vectorRuntime";
import { exportGradient } from "./exportGradient";

// The exporter resolves solid colors to hex. Leave gradients and other paint servers intact.
export function needsContrastStroke(fill: string) {
  return fill === "none" || /^#(?:fff|(?:f[0-9a-f]){3})$/i.test(fill);
}

export type DesignNextBox = {
  id: string;
  kind: "svg";
  convertedFromText?: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  viewBox: { x: number; y: number; width: number; height: number };
  preserveAspectRatio: "none";
  svgMarkupOriginal: string;
  strokeOverride: boolean;
  stroke: string;
  strokeWidth: number;
  strokePosition: "inside" | "outside" | "center";
  strokeLineJoin: string;
  strokeLineCap: string;
  strokeMiterLimit: number;
  nativeGeometrySource?: {
    kind: "svg";
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    viewBox: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
    preserveAspectRatio: "none";
    svgMarkupOriginal: string;
  };
};

export interface DesignNextExportApi {
  buildExportSvg(options?: { mode: "page" | "selection" }): Promise<string>;
  downloadSvg(svg: string, filename: string): void;
  getLastExportScene(): DesignNextScene;
  getLastExportReport(): unknown[];
}

export interface DesignNextScene {
  root: Record<string, unknown>;
  styles: { classes: Record<string, unknown>[] };
  objects: Record<string, unknown>[];
  [key: string]: unknown;
}

// Legacy modules intentionally keep their upstream global factory interfaces.
type Factory = {
  create: (editor: Record<string, unknown>) => Record<string, any>;
};
type Runtime = Window & NestingRuntime & {
  DesignColor: Factory;
  DesignBoxes: Factory;
  DesignPaint: Factory;
  DesignSvgMount: Factory;
  DesignSvgScope: Factory;
  DesignText: Factory;
  DesignView: Factory;
  DesignVector: Record<string, any>;
  DesignExport: {
    create(editor: Record<string, unknown>): DesignNextExportApi;
  };
  DesignGeometry: Record<string, any>;
  DesignWeld: Factory;
};

let loading: Promise<Runtime> | null = null;

export function loadDesignNextExport(): Promise<Runtime> {
  if (!loading) {
    loading = (async () => {
      await loadScript("/lib/paper/paper-full.min.js");
      await import("../../lib/designnext-export/designs-geometry.js");
      await import("../../lib/designnext-export/designs-vector-fonts.js");
      await import("../../lib/designnext-export/designs-vector-shaping.js");
      await import("../../lib/designnext-export/designs-vector-path.js");
      await import("../../lib/designnext-export/designs-vector-boolean.js");
      await import("../../lib/designnext-export/designs-vector-stroke.js");
      await import("../../lib/designnext-export/designs-vector-weld.js");
      await import("../../lib/designnext-export/designs-vector-textpath.js");
      await import("../../lib/designnext-export/designs-vector.js");
      await import("../../lib/designnext-export/designs-color.js");
      await import("../../lib/designnext-export/designs-boxes.js");
      await import("../../lib/designnext-export/designs-paint.js");
      await import("../../lib/designnext-export/designs-svgmount.js");
      await import("../../lib/designnext-export/designs-svgscope.js");
      await import("../../lib/designnext-export/designs-text.js");
      await import("../../lib/designnext-export/designs-view.js");
      await import("../../lib/designnext-export/designs-export-svg.js");
      await import("../../lib/designnext-export/designs-export.js");
      await import("../../lib/designnext-export/designs-weld.js");
      (
        window as Window & {
          DESIGN_EXPORT_NATIVE?: boolean;
        }
      ).DESIGN_EXPORT_NATIVE = true;
      return window as unknown as Runtime;
    })().catch((error) => {
      loading = null;
      throw error;
    });
  }
  return loading;
}

export function createDesignNextExporter(
  runtime: Runtime,
  boxes: DesignNextBox[],
  page: { width: number; height: number; widthMm: number; heightMm: number },
  unit: string,
  selectedIds: readonly string[],
): DesignNextExportApi {
  const state = { CSS_PPI: 96 };
  const color = runtime.DesignColor.create({ state });
  const boxHelpers = runtime.DesignBoxes.create({ state });
  const mount = runtime.DesignSvgMount.create({ state });
  const view = runtime.DesignView.create({ state });

  const paint = runtime.DesignPaint.create({
    state,
    normalizeFillHex: color.normalizeFillHex,
    rgbToHex: color.rgbToHex,
    svgUserStrokeToCanvasPx: view.svgUserStrokeToCanvasPx,
    canvasStrokeToSvgUserUnits: view.canvasStrokeToSvgUserUnits,
    roundSvgStrokeNumber: (value: number) => Number(value.toFixed(6)),
  });
  const scope = runtime.DesignSvgScope.create({ state });
  const text = runtime.DesignText.create({
    state,
    isInvisibleFrameRect: paint.isInvisibleFrameRect,
  });
  const units: Record<
    string,
    { id: string; label: string; pxPerUnit: number }
  > = {
    px: { id: "px", label: "px", pxPerUnit: 1 },
    mm: { id: "mm", label: "mm", pxPerUnit: 96 / 25.4 },
    cm: { id: "cm", label: "cm", pxPerUnit: 96 / 2.54 },
    m: { id: "m", label: "m", pxPerUnit: 96 / 0.0254 },
    in: { id: "in", label: "in", pxPerUnit: 96 },
  };
  const selected = new Set(selectedIds);

  return runtime.DesignExport.create({
    needsContrastStroke,
    exportGradient,
    A4_MM_H: 297,
    A4_MM_W: 210,
    CSS_PPI: 96,
    boxes,
    boxRotation: (box: DesignNextBox) => box.rotation,
    clearOutsideStrokeLayer: paint.clearOutsideStrokeLayer,
    cssColorToHex: paint.cssColorToHex,
    effectiveFillRule: text.effectiveFillRule,
    escapeXml: boxHelpers.escapeXml,
    extractCssColor: paint.extractCssColor,
    getCorelStyleRegistry: runtime.DesignVector.getCorelStyleRegistry,
    getUnitConfig: () => units[unit === "inch" ? "in" : unit] || units.px,
    hasMultiFill: (box: { charFills?: unknown[] }) =>
      Boolean(box.charFills?.some(Boolean)),
    isBoxSelected: (id: string) => selected.has(id),
    isLayerVisible: () => true, // The adapter already resolves ancestor visibility.
    isPaintNone: paint.isPaintNone,
    isSvgItem: boxHelpers.isSvgItem,
    listSvgShapeElements: text.listSvgShapeElements,
    mountSvgInto: mount.mountSvgInto,
    normalizeFillHex: color.normalizeFillHex,
    pxToCorelUnits: runtime.DesignVector.pxToCorelUnits,
    sanitizeFileName: boxHelpers.sanitizeFileName,
    stripInvisibleFrameRects: paint.stripInvisibleFrameRects,
    svgUserStrokeToCanvasPx: view.svgUserStrokeToCanvasPx,
    textBoxToPaths: text.textBoxToPaths,
    transformTextPathsToVisualGeometry: text.transformTextPathsToVisualGeometry,
    uniquifyBoxSvgIds: scope.uniquifyBoxSvgIds,
    getPageState: () => ({
      paperW: page.width,
      paperH: page.height,
      pageOrientation: page.width > page.height ? "landscape" : "portrait",
      pageSizeMm: { w: page.widthMm, h: page.heightMm },
    }),
  });
}
