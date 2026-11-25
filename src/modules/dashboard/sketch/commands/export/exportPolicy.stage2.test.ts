import { beforeEach, describe, expect, it, vi } from "vitest";

const runtime = vi.hoisted(() => ({
  loadDesignNextExport: vi.fn(async () => ({})),
  createDesignNextExporter: vi.fn(() => ({
    buildExportSvg: vi.fn(async () => "<svg/>"),
    getLastExportScene: vi.fn(() => ({})),
    getLastExportReport: vi.fn(() => []),
    downloadSvg: vi.fn(),
  })),
}));
vi.mock("./designNextRuntime", () => runtime);

import {
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  type SketchItem,
} from "../../domain/documents";
import {
  UNCONVERTED_TEXT_EXPORT_MESSAGE,
  UnconvertedTextExportError,
  prepareDesignNextExport,
} from "./exportDocumentToSvg";

const text = (id: string, value = "سلام", visible = true): SketchItem => ({
  id,
  type: "text",
  visible,
  text: value,
  mode: "artistic",
  fontFamily: "Vazir",
  fontSize: 24,
  letterSpacing: 0,
  fill: "#111",
  stroke: null,
  transform: IDENTITY_MATRIX,
});
const rect: SketchItem = {
  id: "r",
  type: "rectangle",
  visible: true,
  fill: "#fff",
  stroke: null,
  size: { width: 10, height: 10 },
  transform: IDENTITY_MATRIX,
};
const doc = (items: SketchItem[]): SketchDocument => ({
  id: "d",
  name: "t",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  displayUnit: "mm",
  page: { width: 100, height: 100 },
  customFonts: [],
  items,
});

describe("Stage 2 export policy: unconverted text never reaches the SVG", () => {
  beforeEach(() => vi.clearAllMocks());

  it("stops a page export that contains live text, before loading DesignNext, without converting", async () => {
    const error = await prepareDesignNextExport(doc([rect, text("t")])).catch((e) => e);
    expect(error).toBeInstanceOf(UnconvertedTextExportError);
    expect(error.message).toBe(UNCONVERTED_TEXT_EXPORT_MESSAGE);
    expect(error.itemIds).toEqual(["t"]);
    expect(runtime.loadDesignNextExport).not.toHaveBeenCalled();
  });

  it("stops a selection export only when the selection contains text", async () => {
    await expect(prepareDesignNextExport(doc([rect, text("t")]), ["t"])).rejects.toBeInstanceOf(UnconvertedTextExportError);
    await expect(prepareDesignNextExport(doc([rect, text("t")]), ["r"])).resolves.toMatchObject({ svg: "<svg/>" });
  });

  it("ignores hidden and blank text (they paint nothing)", async () => {
    await expect(prepareDesignNextExport(doc([rect, text("h", "سلام", false), text("b", "  ")]))).resolves.toMatchObject({ svg: "<svg/>" });
  });
});
