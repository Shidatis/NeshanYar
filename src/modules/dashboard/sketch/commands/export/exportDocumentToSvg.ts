import { fromDocumentUnit, type SketchDocument } from "../../domain/documents";
import { toDesignNextBoxes } from "./designNextAdapter";
import { createDesignNextExporter, loadDesignNextExport } from "./designNextRuntime";

export async function prepareDesignNextExport(document: SketchDocument, selectedIds: readonly string[] = []) {
  const runtime = await loadDesignNextExport();
  const selected = toDesignNextBoxes(document, selectedIds);
  const textItems = selected.items.filter(item => item.type === "text");
  if (textItems.length) {
    const [{ loadFont }, { loadHarfBuzz }] = await Promise.all([
      import("../../domain/text/curves/fontLoader"),
      import("../../domain/text/curves/vectorRuntime"),
    ]);
    await loadHarfBuzz();
    await Promise.all([...new Set(textItems.map(item => item.fontFamily))].map(async family => {
      const font = await loadFont(family);
      await runtime.DesignVector.registerCustomFont(family, font.buffer);
    }));
  }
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
