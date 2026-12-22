import { toDocumentUnit } from "../../domain/documents";
import type { ImportedSvgItem, Matrix2D, SvgPaintPart } from "../../domain/documents";
import { readPaintParts, summarizePaint } from "./svgPaintParts";
import { splitSvgGroups, type SourceGroup } from "./svgGroups";
import { isPageRectangle } from "./assistantBackground";
import {
  createDesignNextExporter,
  loadDesignNextExport,
} from "../export/designNextRuntime";

/**
 * SVG Import = DesignNext "افزودن SVG به سند" (io/designs-import.js
 * importSvgAdditive), run unchanged through its original modules. Only the
 * editor's DOM / UI side effects are stubbed; the resulting DesignNext boxes
 * are adapted to Sketch items (markup and viewBox kept verbatim).
 */
export interface DesignNextImportedBox {
  assistantBackground?: boolean;
  sourceIndex?: number;
  groups?: SourceGroup[];
  id: number;
  name?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  viewBox: { x: number; y: number; width: number; height: number };
  svgMarkup: string;
  rotation?: number;
  flipX?: boolean;
  flipY?: boolean;
  visible?: boolean;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  paintParts?: SvgPaintPart[];
  strokeLineJoin?: "miter" | "round" | "bevel";
  strokeMiterLimit?: number;
  paintMode?: "single" | "mixed";
  convertedFromText?: boolean;
}

export interface DesignNextImportResult {
  boxes: DesignNextImportedBox[];
  status: string;
  page?: { width: number; height: number };
}

type Api = Record<string, (...args: any[]) => any>;
type Factory = { create(editor: Record<string, unknown>): Api };

let modules: Promise<void> | null = null;

function loadImportModules(): Promise<void> {
  if (!modules) {
    modules = (async () => {
      await loadDesignNextExport();
      await import("../../lib/designnext-export/designs-shapes.js");
      await import("../../lib/designnext-export/designs-svgobjects.js");
      await import("../../lib/designnext-export/designs-import.js");
    })().catch((error) => {
      modules = null;
      throw error;
    });
  }
  return modules;
}

/** Late-bound wrapper, like DesignNext main.js hoisted bridges. */
function late(get: () => Api, name: string) {
  return (...args: unknown[]) => get()[name](...args);
}

// Presentation attributes inherit without overriding child or CSS declarations.
// A width alone never creates a stroke (the SVG default stroke is none).
export function applySvgPaintDefaults(svg: SVGSVGElement) {
  if (!svg.getAttribute("fill")?.trim()) svg.setAttribute("fill", "#000000");
  if (!svg.getAttribute("stroke-width")?.trim()) {
    svg.setAttribute("stroke-width", "1");
  }
}

// Assistant SVG has no CSS. Resolve each property before MiniSVG extraction.
export function resolveAssistantStrokes(root: Element) {
  const keys = ["stroke", "stroke-width", "stroke-linecap", "stroke-linejoin",
    "stroke-miterlimit", "stroke-opacity", "stroke-dasharray"];
  for (const shape of Array.from(root.getElementsByTagName("*"))) {
    if (!/^(path|circle|rect|ellipse|polygon|text)$/.test(shape.localName)) continue;
    for (const key of keys) {
      const own = shape.getAttribute(key)?.trim();
      if (own && own !== "inherit") continue;
      for (let parent = shape.parentNode; parent?.nodeType === 1; parent = parent.parentNode) {
        const value = (parent as Element).getAttribute(key)?.trim();
        if (value && value !== "inherit") {
          shape.setAttribute(key, value);
          break;
        }
        if (parent === root) break;
      }
    }
  }
}

export async function importSvgWithDesignNext(
  text: string,
  fileName: string,
  readPage = false,
  source: "file" | "assistant" = "file",
): Promise<DesignNextImportResult> {
  await loadImportModules();
  const runtime = (await loadDesignNextExport()) as unknown as Record<
    string,
    Factory
  > &
    Parameters<typeof createDesignNextExporter>[0];
  const g = runtime as unknown as Record<string, Factory>;

  const CSS_PPI = 96;
  const exporter = createDesignNextExporter(
    runtime,
    [],
    { width: 0, height: 0, widthMm: 0, heightMm: 0 },
    "px",
    [],
  ) as unknown as Api;
  let status = "";
  const state = {
    CSS_PPI,
    MM_TO_PX: CSS_PPI / 25.4,
    MAX_CANVAS_PX: Math.round(10 * (CSS_PPI / 0.0254)),
    CANVAS_GROW_PAD: 400,
    nextId: 1,
    boxes: [] as DesignNextImportedBox[],
    undoStack: [] as unknown[],
    redoStack: [] as unknown[],
    historySuspended: false,
    designDirty: false,
    get DN_IDX_ATTR() {
      return (scope as unknown as { __state: { DN_IDX_ATTR: string } }).__state
        .DN_IDX_ATTR;
    },
    get restoreTpBoxes() {
      return exporter.restoreTpBoxes;
    },
  };
  const noop = () => undefined;
  const color = g.DesignColor.create({ state });
  const boxHelpers = g.DesignBoxes.create({ state });
  const view = g.DesignView.create({ state });
  const paint: Api = g.DesignPaint.create({
    readPaintParts,
    state,
    normalizeFillHex: color.normalizeFillHex,
    rgbToHex: color.rgbToHex,
    isSvgItem: boxHelpers.isSvgItem,
    svgUserStrokeToCanvasPx: view.svgUserStrokeToCanvasPx,
    canvasStrokeToSvgUserUnits: view.canvasStrokeToSvgUserUnits,
    withMountedSvg: late(() => objects, "withMountedSvg"),
    roundSvgStrokeNumber: (value: number) => Number(value.toFixed(6)),
    uniquifyBoxSvgIds: late(() => scope, "uniquifyBoxSvgIds"),
    mountSvgInto: late(() => mount, "mountSvgInto"),
  });
  const textApi = g.DesignText.create({
    state,
    isInvisibleFrameRect: paint.isInvisibleFrameRect,
  });
  const mount: Api = g.DesignSvgMount.create({
    state,
    extractCssColor: paint.extractCssColor,
    isInvisibleFrameRect: paint.isInvisibleFrameRect,
    normalizeBoxStrokeModel: paint.normalizeBoxStrokeModel,
    elementBBoxInSvgUserSpace: textApi.elementBBoxInSvgUserSpace,
  });
  const shapes = g.DesignShapes.create({ state });
  const scope: Api = g.DesignSvgScope.create({
    state,
    detectCorelSvg: late(() => imp, "detectCorelSvg"),
    svgGraphicKeepOut: paint.svgGraphicKeepOut,
    svgNodeTag: paint.svgNodeTag,
    svgLogicalObjectTags: shapes.svgLogicalObjectTags,
  });
  // DOM / view / panel side effects of the DesignNext editor are not part of
  // the import result (Sketch owns rendering, selection and History).
  const ui = {
    createSvgElement: noop,
    ensureCanvasFits: noop,
    revealCanvasPoint: noop,
    placementAtCanvasCenter: () => ({ x: 0, y: 0 }),
    pushHistory: noop,
    renderList: noop,
    selectBox: noop,
    setSelection: noop,
    updateSelectionStatus: noop,
    setStatus: (message: string) => {
      status = String(message ?? "");
    },
  };
  const objects: Api = g.DesignSvgObjects.create({
    state,
    ...ui,
    collectSvgResourceMarkup: scope.collectSvgResourceMarkup,
    detectSvgPaint: paint.detectSvgPaint,
    detectSvgStrokeSourceFields: paint.detectSvgStrokeSourceFields,
    escapeXml: boxHelpers.escapeXml,
    inferUnitsPerCm: mount.inferUnitsPerCm,
    normalizeBoxStrokeModel: paint.normalizeBoxStrokeModel,
    parseSvgLength: mount.parseSvgLength,
    readDeclaredViewBox: mount.readDeclaredViewBox,
    strokeImportFromDetected: paint.strokeImportFromDetected,
  });
  const ancestry: SourceGroup[][] = [];
  let startsWithBackground = false;
  const imp: Api = g.DesignImport.create({
    applySvgPaintDefaults(svg: SVGSVGElement) {
      if (source === "assistant") resolveAssistantStrokes(svg);
      applySvgPaintDefaults(svg);
    },
    state,
    ...ui,
    addSvgItem: objects.addSvgItem,
    addSvgObjects: objects.addSvgObjects,
    buildMiniSvgForLogicalObject: objects.buildMiniSvgForLogicalObject,
    buildTpRestoredObjectSpecs: objects.buildTpRestoredObjectSpecs,
    contentFramesOutsideDeclaredPage: objects.contentFramesOutsideDeclaredPage,
    withMountedSvg: objects.withMountedSvg,
    detectSvgLogicalObjects: (svg: SVGSVGElement, raw: string) => {
      const leaves = splitSvgGroups(scope.detectSvgLogicalObjects(svg, raw), ancestry);
      startsWithBackground = source === "assistant" && leaves.length > 0 &&
        isPageRectangle(leaves[0], mount.readDeclaredViewBox(svg));
      return leaves;
    },
    scopeSvgIdsAndClasses: scope.scopeSvgIdsAndClasses,
    stripDnIdx: scope.stripDnIdx,
    inferUnitsPerCm: mount.inferUnitsPerCm,
    maxStrokeExtent: mount.maxStrokeExtent,
    measureSvgContentBox: mount.measureSvgContentBox,
    normalizeSvgContentIntoFrame: mount.normalizeSvgContentIntoFrame,
    parseSvgLength: mount.parseSvgLength,
    readDeclaredViewBox: mount.readDeclaredViewBox,
    sanitizeSvgRoot: mount.sanitizeSvgRoot,
    shapeBBoxInSvg: textApi.shapeBBoxInSvg,
    stripInvisibleFrameRects: paint.stripInvisibleFrameRects,
    captureDesignSnapshot: () => null,
    rebuildBoxesFromSnapshot: () => {
      state.boxes.length = 0;
    },
    cancelPointerGestures: noop,
    exitTextEdit: noop,
    clearHistoryCoalesce: noop,
    updateHistoryButtons: noop,
    fitViewToDocumentSettled: noop,
  });

  let page: DesignNextImportResult["page"];
  const capturePage = (size: { w: number; h: number } | null) => {
    if (size) page = { width: toDocumentUnit(size.w, "mm"), height: toDocumentUnit(size.h, "mm") };
  };
  const ok = imp.importSvgAdditive(text, fileName, readPage ? capturePage : undefined);
  if (!ok) {
    throw new Error(status || "افزودن SVG ناموفق بود.");
  }
  const boxes = state.boxes.slice();
  for (const box of boxes) {
    if (startsWithBackground && box.sourceIndex === 0) {
      const paint = box.paintParts?.[0];
      const fill = paint ? paint.fill : box.fill;
      if (fill && fill !== "none" && !(paint ? paint.stroke : Number(box.strokeWidth) > 0)) {
        box.assistantBackground = true;
      }
    }
    if (box.sourceIndex != null) box.groups = ancestry[box.sourceIndex];
  }
  return { boxes, status, page };
}

/**
 * DesignNext box (document px, viewBox = SVG user units, preserveAspectRatio
 * none) -> Sketch item whose local space is the SVG user space.
 */
export function designNextBoxToSketchItem(
  box: DesignNextImportedBox,
  id: string,
): ImportedSvgItem {
  const vb = box.viewBox;
  const sx = box.width / vb.width;
  const sy = box.height / vb.height;
  let m: Matrix2D = {
    a: sx,
    b: 0,
    c: 0,
    d: sy,
    e: box.x - vb.x * sx,
    f: box.y - vb.y * sy,
  };

  // DesignNext rotates / flips a box about its centre (CSS degrees, clockwise).
  const theta = ((Number(box.rotation) || 0) * Math.PI) / 180;
  if (theta || box.flipX || box.flipY) {
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const fx = box.flipX ? -1 : 1;
    const fy = box.flipY ? -1 : 1;
    // R * F about the centre, applied after the placement matrix.
    const ra = cos * fx;
    const rb = sin * fx;
    const rc = -sin * fy;
    const rd = cos * fy;
    const re = cx - ra * cx - rc * cy;
    const rf = cy - rb * cx - rd * cy;
    m = {
      a: ra * m.a + rc * m.b,
      b: rb * m.a + rd * m.b,
      c: ra * m.c + rc * m.d,
      d: rb * m.c + rd * m.d,
      e: ra * m.e + rc * m.f + re,
      f: rb * m.e + rd * m.f + rf,
    };
  }
  const degrees = Number(box.rotation) || 0;
  return {
    id,
    type: "svg",

    convertedFromText: !!box.convertedFromText,
    ...(box.assistantBackground ? { assistantBackgroundId: id } : {}),

    importedAppearance: box.paintParts?.length ? summarizePaint(box.paintParts.map(part => ({
      ...part,
      scale: part.scale * sx,
      stroke: part.stroke && { ...part.stroke, width: part.stroke.width * sx },
    }))) : {
      fill: box.fill && box.fill !== "none" ? box.fill : null,

      stroke:
        box.stroke && box.stroke !== "none" && Number(box.strokeWidth) > 0
          ? {
              color: box.stroke,
              width: Number(box.strokeWidth),
              join: box.strokeLineJoin ?? "miter",
              miterLimit: box.strokeMiterLimit ?? 4,
              mode: "normal",
              position: "outside",
            }
          : null,

      paintMode: box.paintMode ?? "single",
    },
    name: box.name || "svg",
    visible: box.visible !== false,
    parentId: null,
    rotationDegrees: ((-degrees % 360) + 360) % 360,
    transform: m,
    markup: box.svgMarkup,
    viewBox: { ...vb },
  };
}
