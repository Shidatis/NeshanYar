import { fromDocumentUnit, type SketchDocument } from "../../domain/documents";
import { toDesignNextBoxes } from "./designNextAdapter";
import { createDesignNextExporter, loadDesignNextExport } from "./designNextRuntime";

export const UNCONVERTED_TEXT_EXPORT_MESSAGE =
  "خروجی SVG متوقف شد: محدودهٔ خروجی شامل متن تبدیل‌نشده است. ابتدا متن‌ها را با «تبدیل به منحنی» تبدیل کنید.";

/** Stage 2 policy: no live text may reach the final SVG and export never auto-converts. */
export class UnconvertedTextExportError extends Error {
  readonly itemIds: readonly string[];
  constructor(itemIds: readonly string[]) {
    super(UNCONVERTED_TEXT_EXPORT_MESSAGE);
    this.name = "UnconvertedTextExportError";
    this.itemIds = itemIds;
  }
}

export async function prepareDesignNextExport(document: SketchDocument, selectedIds: readonly string[] = []) {
  const selected = toDesignNextBoxes(document, selectedIds);
  const textItems = selected.items.filter(item => item.type === "text");
  if (textItems.length) {
    throw new UnconvertedTextExportError(textItems.map(item => item.id));
  }
  const runtime = await loadDesignNextExport();
  const exporter = createDesignNextExporter(runtime, selected.boxes, {
    ...document.page,
    widthMm: fromDocumentUnit(document.page.width, "mm"),
    heightMm: fromDocumentUnit(document.page.height, "mm"),
  }, document.displayUnit, selected.selectedIds);
  const svg = await exporter.buildExportSvg({ mode: selectedIds.length ? "selection" : "page" });
  return { svg, scene: exporter.getLastExportScene(), report: exporter.getLastExportReport(), exporter };
}

export async function exportDocumentToSvg(document: SketchDocument, selectedIds: readonly string[] = []): Promise<string> {
  return (await prepareDesignNextExport(document, selectedIds)).svg;
}

export async function exportAndDownload(document: SketchDocument, selectedIds: readonly string[] = [], filename = "Tabloyar-design") {
  const result = await prepareDesignNextExport(document, selectedIds);
  result.exporter.downloadSvg(result.svg, filename);
  return result.report;
}
