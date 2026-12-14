import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { cutDocument, knifeEnd, type PaperRuntime } from "./knife";
import {
  IDENTITY_MATRIX,
  type SketchDocument,
  type RectangleItem,
  applyDocumentChange,
} from "../domain/documents";
import {
  createDocumentHistory,
  commitDocumentChange,
  undoDocument,
  redoDocument,
} from "../application/history";
const paper: PaperRuntime = runInNewContext(
  readFileSync("public/lib/paper/paper-full.min.js", "utf8") + ";paper",
  {
    self: { navigator: { userAgent: "test" } },
    setInterval: () => 0,
    clearInterval: () => {},
  },
);
const rect: RectangleItem = {
  id: "a",
  type: "rectangle",
  size: { width: 100, height: 100 },
  visible: true,
  transform: IDENTITY_MATRIX,
  fill: "#ff0000",
  stroke: null,
};
const doc: SketchDocument = {
  id: "doc",
  name: "test",
  schemaVersion: 1,
  page: { width: 500, height: 500 },
  displayUnit: "cm",
  items: [rect, { ...rect, id: "b" }],
  customFonts: [],
};
const a = { x: -20, y: 50 },
  b = { x: 120, y: 50 };
it("splits selected items in place, undo and redo in one step", () => {
  const change = cutDocument(paper, doc, ["a"], a, b).change!;
  expect(change?.add).toHaveLength(2);
  const history = commitDocumentChange(createDocumentHistory(doc), change);
  expect(history.present.items[2].id).toBe("b");
  expect(undoDocument(history).present).toEqual(doc);
  expect(redoDocument(undoDocument(history)).present).toEqual(history.present);
  expect(
    applyDocumentChange(doc, cutDocument(paper, doc, [], a, b).change!).items,
  ).toHaveLength(4);
});
it("ignores incomplete and tangent cuts", () => {
  expect(cutDocument(paper, doc, [], a, { x: 40, y: 50 }).change).toBeNull();
  expect(
    cutDocument(paper, doc, [], { x: -1, y: 0 }, { x: 120, y: 0 }).change,
  ).toBeNull();
});
it("retains a counter in a converted glyph", () => {
  const d = "M0 0H100V100H0Z M25 25V75H75V25Z";
  const change = cutDocument(
    paper,
    {
      ...doc,
      items: [
        {
          ...rect,
          type: "svg",
          markup: "<svg/>",
          viewBox: { x: 0, y: 0, width: 100, height: 100 },
          convertedFromText: true,
          vectorPaths: [{ d, fill: rect.fill }],
        },
      ],
    },
    [],
    { x: -10, y: 10 },
    { x: 110, y: 10 },
  ).change;
  expect(change?.add).toHaveLength(2);
  expect(
    change?.add?.some(
      ({ item }) =>
        item.type === "svg" &&
        item.geometryPaths?.[0].match(/M/g)?.length === 2,
    ),
  ).toBe(true);
});
it("snaps to 15 degrees", () => {
  const p = knifeEnd({ x: 0, y: 0 }, { x: 100, y: 25 }, true);
  expect((Math.atan2(p.y, p.x) * 180) / Math.PI).toBeCloseTo(15);
});
it("cuts a rotated ellipse and keeps stroke and transform", () => {
  const ellipse = {
    ...rect,
    type: "ellipse" as const,
    transform: { a: 0, b: 1, c: -1, d: 0, e: 100, f: 0 },
    stroke: {
      width: 2,
      color: "#000000",
      mode: "normal" as const,
      position: "outside" as const,
      join: "round" as const,
      miterLimit: 4,
    },
  };
  const result = cutDocument(
    paper,
    { ...doc, items: [ellipse] },
    [],
    a,
    b,
  ).change;
  expect(result?.add).toHaveLength(2);
  expect(result?.add?.[0].item).toMatchObject({
    stroke: ellipse.stroke,
    transform: ellipse.transform,
  });
});
it("separates three regions of a concave shape", () => {
  const d = "M0 0H20V80H80V0H100V100H0Z";
  const change = cutDocument(
    paper,
    {
      ...doc,
      items: [
        {
          ...rect,
          type: "path",
          geometry: {
            d,
            fillRule: "nonzero",
            viewBox: { x: 0, y: 0, width: 100, height: 100 },
          },
        },
      ],
    },
    [],
    a,
    b,
  ).change;
  expect(change?.add).toHaveLength(3);
});
it("cuts only one arm of a U without continuing across the gap", () => {
  const d = "M0 0H20V80H80V0H100V100H0Z";
  const item = {
    ...rect,
    type: "path" as const,
    geometry: {
      d,
      fillRule: "nonzero" as const,
      viewBox: { x: 0, y: 0, width: 100, height: 100 },
    },
  };
  const result = cutDocument(
    paper,
    { ...doc, items: [item] },
    [],
    { x: 50, y: 50 },
    b,
  );
  expect(result.change?.add).toHaveLength(2);
  expect(
    result.change?.add?.map(({ item }) => item.type === "svg" && item.viewBox),
  ).toContainEqual({ x: 80, y: 0, width: 20, height: 50 });
});
it("opens a converted glyph from its counter to the outside without cutting the opposite wall", () => {
  const d = "M0 0H100V100H0Z M25 25V75H75V25Z";
  const item = {
    ...rect,
    type: "svg" as const,
    markup: "<svg/>",
    viewBox: { x: 0, y: 0, width: 100, height: 100 },
    convertedFromText: true,
    vectorPaths: [{ d, fill: rect.fill }],
  };
  const result = cutDocument(
    paper,
    { ...doc, items: [item] },
    [],
    { x: 50, y: 50 },
    b,
  );
  expect(result.change?.add).toHaveLength(1);
  const part = result.change!.add![0].item;
  expect(
    part.type === "svg" && part.geometryPaths?.[0].match(/M/g),
  ).toHaveLength(1);
});
it("preserves curved edges on a diagonal cut from inside a counter", () => {
  const d =
    "M0 50C0 -16 100 -16 100 50C100 116 0 116 0 50Z M25 50C25 83 75 83 75 50C75 17 25 17 25 50Z";
  const item = {
    ...rect,
    type: "svg" as const,
    markup: "<svg/>",
    viewBox: { x: 0, y: 0, width: 100, height: 100 },
    convertedFromText: true,
    vectorPaths: [{ d, fill: rect.fill }],
  };
  const result = cutDocument(
    paper,
    { ...doc, items: [item] },
    [],
    { x: 110, y: -10 },
    { x: 50, y: 50 },
  );
  expect(result.change?.add).toHaveLength(1);
  const part = result.change!.add![0].item;
  expect(part.type === "svg" && part.geometryPaths?.[0]).toMatch(/[cC]/);
});
it("keeps the shared Weld geometry runtime usable after cutting", () => {
  const shared = paper as PaperRuntime & { setup(size: number[]): void };
  shared.setup([8, 8]);
  const geometry = runInNewContext(
    readFileSync(
      "src/modules/dashboard/sketch/lib/designnext-export/designs-geometry.js",
      "utf8",
    ) + ";window.DesignGeometry",
    { window: {}, paper },
  );
  const piece = cutDocument(paper, doc, ["a"], a, b).change!.add![0].item;
  if (piece.type !== "svg") throw Error("Expected vector piece");
  const d = piece.geometryPaths![0];
  const transformed = geometry.applySvgMatrixToPathData(d, {
    a: 1,
    b: 0,
    c: 0,
    d: 1,
    e: 20,
    f: 15,
  });
  expect(transformed).toBeTruthy();
  expect(geometry.getPathBounds(transformed).width).toBeCloseTo(100);
});

it("keeps untouched dots with the larger piece, including through undo and redo", () => {
  const d = "M0 0H100V100H0Z M15 -20H25V-10H15Z M45 -20H55V-10H45Z";
  const word = {
    ...rect,
    type: "svg" as const,
    convertedFromText: true,
    markup: "<svg/>",
    viewBox: { x: 0, y: -20, width: 100, height: 120 },
    vectorPaths: [{ d, fill: rect.fill }],
  };
  const initial = { ...doc, items: [word] };
  const change = cutDocument(
    paper,
    initial,
    [],
    { x: -10, y: 80 },
    { x: 110, y: 80 },
  ).change!;
  const history = commitDocumentChange(createDocumentHistory(initial), change);
  expect(history.present.items).toHaveLength(2);
  const [main, small] = history.present.items;
  expect(main).toMatchObject({
    id: word.id,
    viewBox: { x: 0, y: -20, width: 100, height: 100 },
  });
  expect(main.type === "svg" && main.geometryPaths).toHaveLength(3);
  expect(small).toMatchObject({
    viewBox: { x: 0, y: 80, width: 100, height: 20 },
  });
  expect(undoDocument(history).present).toEqual(initial);
  expect(redoDocument(undoDocument(history)).present).toEqual(history.present);
});
