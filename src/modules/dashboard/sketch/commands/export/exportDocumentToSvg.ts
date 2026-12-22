import { legacyAssistantBackground } from "../import-svg/assistantBackground";
import { MIN_STROKE_WIDTH_PX } from "../../domain/documents/strokeWidthUnits";
import { prepareNestingPaths } from "./prepareNestingPaths";
import { normalizePathPaint } from "./normalizePathPaint";
import { normalizeExportedText } from "./normalizeExportedText";
import { fromDocumentUnit, type SketchDocument } from "../../domain/documents";
import { exportItems, toDesignNextBoxes } from "./designNextAdapter";
import {
  createDesignNextExporter,
  loadDesignNextExport,
} from "./designNextRuntime";

export const UNCONVERTED_TEXT_EXPORT_MESSAGE =
  "یک متن درون SVG به منحنی تبدیل نشد. متن توکار را در فایل مبدأ به منحنی تبدیل کنید.";

/** Never silently emit text that depends on a font on another machine. */
export class UnconvertedTextExportError extends Error {
  readonly itemIds: readonly string[];
  constructor(itemIds: readonly string[]) {
    super(UNCONVERTED_TEXT_EXPORT_MESSAGE);
    this.name = "UnconvertedTextExportError";
    this.itemIds = itemIds;
  }
}

const CHECK_EXPORT_SELF_INTERSECTIONS = false;
const LIVE_TEXT = /<(?:[\w.-]+:)?text\b/i;
export async function prepareDesignNextExport(
  document: SketchDocument,
  selectedIds: readonly string[] = [],
) {
  const legacyId = legacyAssistantBackground(document);
  const foreground = document.items.filter(item =>
    item.type !== "svg" || (item.assistantBackgroundId !== item.id && item.id !== legacyId),
  );
  const excludedBackground = foreground.length !== document.items.length;
  if (excludedBackground) {
    document = { ...document, items: foreground };
  }
  const items = exportItems(document, selectedIds);
  if (!items.length && excludedBackground) {
    throw new Error("به‌جز زمینهٔ طرح دستیار، شکلی برای خروجی وجود ندارد.");
  }
  const converted = new Map<string, SketchDocument["items"][number]>();
  const outlinedRects = new Set<string>();
  for (const item of items) {
    // The SVG reader strips invisible rects as layout frames before paint resolution.
    if (item.type === "rectangle" && (!item.fill || item.fill === "none") && !item.stroke) {
      outlinedRects.add(item.id);
      converted.set(item.id, {
        ...item,
        stroke: {
          color: "#000000", width: MIN_STROKE_WIDTH_PX, mode: "normal",
          position: "outside", join: "miter", miterLimit: 4,
        },
      });
      continue;
    }
    let text = item.type === "text" ? item : null;
    if (item.type === "svg" && !("vectorPaths" in item) && LIVE_TEXT.test(item.markup)) {
      const { editableSvgText } = await import("../import-svg/editableSvgText");
      text = await editableSvgText(item);
    }
    if (!text) continue;
    const { designNextTextToVectorItem } = await import("../convert-to-curves/designNextTextToCurves");
    converted.set(item.id, await designNextTextToVectorItem(text));
  }
  const selected = toDesignNextBoxes(converted.size ? {
    ...document,
    items: document.items.map(item => converted.get(item.id) ?? item),
  } : document, selectedIds);
  // Imported SVG objects keep their own <text> elements (DesignNext may emit
  // them as live <text>): the same rule applies to them.
  const textItems = selected.items.filter(
    (item) =>
      item.type === "text" ||
      (item.type === "svg" &&
        !("vectorPaths" in item) &&
        LIVE_TEXT.test(item.markup)),
  );
  if (textItems.length) {
    throw new UnconvertedTextExportError(textItems.map((item) => item.id));
  }
  const runtime = await loadDesignNextExport();
  const exportBoxes = selected.boxes.map((box) => ({
    ...box,
    contrastStrokeWidth: MIN_STROKE_WIDTH_PX,
    alignImportedStroke: !box.strokeOverride && box.strokePosition !== "center",
    strokePosition: outlinedRects.has(box.id) ? "center" as const : box.strokePosition,
  }));
  const exporter = createDesignNextExporter(
    runtime,
    exportBoxes,
    {
      ...document.page,
      widthMm: fromDocumentUnit(document.page.width, "mm"),
      heightMm: fromDocumentUnit(document.page.height, "mm"),
    },
    document.displayUnit,
    selected.selectedIds,
  );
  const rawSvg = await exporter.buildExportSvg({
    mode: selectedIds.length ? "selection" : "page",
  });

  const painted = normalizePathPaint(normalizeExportedText(rawSvg));
  const svg = CHECK_EXPORT_SELF_INTERSECTIONS
    ? prepareNestingPaths(painted, runtime)
    : painted;
  if (LIVE_TEXT.test(svg)) {
    throw new UnconvertedTextExportError([]);
  }

  return {
    svg,
    scene: exporter.getLastExportScene(),
    report: exporter.getLastExportReport(),
    exporter,
  };
}

export async function exportDocumentToSvg(
  document: SketchDocument,
  selectedIds: readonly string[] = [],
): Promise<string> {
  return (await prepareDesignNextExport(document, selectedIds)).svg;
}

export async function exportAndDownload(
  document: SketchDocument,
  selectedIds: readonly string[] = [],
  filename = "Tabloyar-design",
) {
  const result = await prepareDesignNextExport(document, selectedIds);
  result.exporter.downloadSvg(result.svg, filename);
  return result.report;
}
