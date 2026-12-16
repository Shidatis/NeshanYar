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
import { prepareDesignNextExport } from "./exportDocumentToSvg";

const convert = vi.hoisted(() => vi.fn(async (item: SketchItem) => ({
  ...item, type: "svg", convertedFromText: true,
  markup: "<svg/>", viewBox: { x: 0, y: 0, width: 10, height: 10 },
  vectorPaths: [{ d: "M0 0L10 0L10 10Z", fill: "#111" }],
})));
vi.mock("../convert-to-curves/designNextTextToCurves", () => ({
  designNextTextToVectorItem: convert,
}));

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

  it("outlines text on the export copy only", async () => {
    const source = doc([rect, text("t")]);
    await prepareDesignNextExport(source);
    expect(convert).toHaveBeenCalledOnce();
    expect(source.items[1]).toEqual(text("t"));
    expect(runtime.createDesignNextExporter).toHaveBeenCalledWith(
      expect.anything(), expect.arrayContaining([expect.objectContaining({ id: "t", convertedFromText: true })]),
      expect.anything(), "mm", [],
    );
  });

  it("only outlines selected text and propagates conversion failure", async () => {
    convert.mockRejectedValueOnce(new Error("missing font"));
    await expect(prepareDesignNextExport(doc([rect, text("t")]), ["t"])).rejects.toThrow("missing font");
    await expect(prepareDesignNextExport(doc([rect, text("t")]), ["r"])).resolves.toMatchObject({ svg: "<svg/>" });
    expect(convert).toHaveBeenCalledOnce();
  });

  it("ignores hidden and blank text (they paint nothing)", async () => {
    await expect(prepareDesignNextExport(doc([rect, text("h", "سلام", false), text("b", "  ")]))).resolves.toMatchObject({ svg: "<svg/>" });
    expect(convert).not.toHaveBeenCalled();
  });
});
