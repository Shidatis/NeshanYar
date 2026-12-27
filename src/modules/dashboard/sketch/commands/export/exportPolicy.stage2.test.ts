import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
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
import { createSketchSession } from "../../application/editor/SketchSession";
import { exportSnapshot } from "./exportSnapshot";
import { pricingDocument } from "./pricingDocument";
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

  it("omits only the original assistant background and only for pricing", async ({ onTestFinished }) => {
    vi.stubGlobal("DOMParser", DOMParser);
    vi.stubGlobal("XMLSerializer", XMLSerializer);
    onTestFinished(() => { vi.unstubAllGlobals(); });
    const bg: SketchItem = {
      id: "bg", assistantBackgroundId: "bg", type: "svg", visible: true,
      transform: IDENTITY_MATRIX, markup: "<svg><rect width='100' height='100'/></svg>",
      viewBox: { x: 0, y: 0, width: 100, height: 100 },
    };
    const source = doc([bg, { ...bg, id: "copy" }, rect]);
    for (const ids of [[], ["bg", "copy", "r"]]) {
      await prepareDesignNextExport(source, ids);
      expect(runtime.createDesignNextExporter).toHaveBeenLastCalledWith(
        expect.anything(), expect.arrayContaining([expect.objectContaining({ id: "bg" })]),
        expect.anything(), "mm", expect.anything(),
      );
      await prepareDesignNextExport(pricingDocument(source), ids);
      expect(runtime.createDesignNextExporter).toHaveBeenLastCalledWith(
        expect.anything(), [expect.objectContaining({ id: "copy" }), expect.objectContaining({ id: "r" })],
        expect.anything(), "mm", expect.anything(),
      );
    }
    expect(source.items[0]).toBe(bg);
    expect(() => pricingDocument(doc([bg]))).toThrow("زمینه");
    const plain = doc([rect]);
    expect(pricingDocument(plain)).toBe(plain);
  });

  it.each(["inside", "outside"] as const)("keeps %s outlines as strokes for page, selection and pricing", async position => {
    const stroke = { position, width: 3, color: "#123456", mode: "normal" as const, join: "round" as const, miterLimit: 4 };
    const source = doc([{ ...rect, stroke }]);
    for (const [design, ids] of [[source, []], [source, ["r"]], [pricingDocument(source), []]] as const) {
      await prepareDesignNextExport(design, ids);
      expect(runtime.createDesignNextExporter).toHaveBeenLastCalledWith(
        expect.anything(), [expect.objectContaining({
          strokePosition: "center", stroke: stroke.color, strokeWidth: 3, strokeLineJoin: "round",
        })], expect.anything(), "mm", expect.anything(),
      );
    }
    expect(stroke.position).toBe(position);
  });

  it("adds a 0.2 mm outline to a colorless rectangle on the export copy only", async () => {
    const empty = { ...rect, fill: null };
    await prepareDesignNextExport(doc([empty, { ...rect, id: "painted" }]));
    expect(runtime.createDesignNextExporter).toHaveBeenLastCalledWith(
      expect.anything(), [
        expect.objectContaining({ stroke: "#000000", strokeWidth: expect.closeTo(0.2 * 96 / 25.4, 8) }),
        expect.objectContaining({ stroke: "none", strokeWidth: 0 }),
      ], expect.anything(), "mm", [],
    );
    expect(empty.stroke).toBeNull();
  });

  it.each([null, "t"])("outlines the active draft without committing it (base %s)", async baseId => {
    const session = createSketchSession(doc(baseId ? [text("t")] : []));
    const original = session.documentStore.getState().getDocument();
    const draft = text("t", "متن تازه");
    if (draft.type !== "text") throw new Error("Expected text");
    session.textEdit.begin(draft, baseId);
    await prepareDesignNextExport(exportSnapshot(session));
    expect(convert).toHaveBeenCalledWith(expect.objectContaining({ text: draft.text }));
    expect(session.textEdit.getSnapshot()?.draft.text).toBe(draft.text);
    expect(session.documentStore.getState().getDocument()).toBe(original);
  });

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
