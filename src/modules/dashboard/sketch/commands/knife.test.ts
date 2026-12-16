import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import { cutDocument, knifeEnd, splitStrokePaths, type PaperRuntime } from "./knife";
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
it.each([0, 1.2, -2])("keeps the diamond's three strokes together on each side at x=%s", x => {
  const scope = new paper.PaperScope();
  try {
    scope.setup([1, 1]);
    const d = "M -108 -76 H 108 M -65 -124 L -37 -76 L 0 -124 L 37 -76 L 65 -124 M -37 -76 L 0 62 L 37 -76";
    const { paths } = splitStrokePaths(scope, new scope.CompoundPath(d), { x, y: -150 }, { x, y: 100 });
    expect(paths).toHaveLength(2);
    const [left, right] = paths.map(data => new scope.CompoundPath(data));
    for (const half of [left, right]) {
      expect(half.children).toHaveLength(3);
      expect(half.children!.every(path => !path.closed)).toBe(true);
    }
    expect(left.bounds.x + left.bounds.width).toBeCloseTo(x, 6);
    expect(right.bounds.x).toBeCloseTo(x, 6);
  } finally {
    paper.activate();
    scope.remove();
  }
});

it("splits selected items in place, undo and redo in one step", () => {
  const change = cutDocument(paper, doc, ["a"], a, b).change!;
  expect(change?.add).toHaveLength(2);
  const history = commitDocumentChange(createDocumentHistory(doc), change);
  expect(history.present.items[2].id).toBe("b");
  expect(undoDocument(history).present).toEqual(doc);
  expect(redoDocument(undoDocument(history)).present).toEqual(history.present);
  expect(
    applyDocumentChange(doc, cutDocument(paper, doc, ["a", "b"], a, b).change!).items,
  ).toHaveLength(4);
});
it("cuts only the frontmost shape and leaves the lower layer intact", () => {
  const change = cutDocument(paper, doc, [], a, b).change!;
  expect(change.remove).toEqual(["b"]);
  const items = applyDocumentChange(doc, change).items;
  expect(items).toHaveLength(3);
  expect(items[0]).toEqual(rect);
  expect(items[1].id).toBe("b");
});
it("cuts a foreground object inside a background without crossing the background edges", () => {
  const background = { ...rect, size: { width: 400, height: 300 } };
  const front = { ...rect, id: "front", transform: { ...IDENTITY_MATRIX, e: 100 } };
  const hidden = { ...front, id: "hidden", visible: false };
  const scene = { ...doc, items: [background, front, hidden] };
  const change = cutDocument(paper, scene, [], { x: 80, y: 50 }, { x: 220, y: 50 }).change!;
  expect(change.remove).toEqual(["front"]);
  expect(applyDocumentChange(scene, change).items[3]).toEqual(hidden);
});
it("cuts all crossed members of a selected group in one undo step", () => {
  const group = { id: "g", type: "group" as const, visible: true, transform: IDENTITY_MATRIX };
  const items = [...doc.items.map(item => ({ ...item, parentId: group.id })), group];
  const scene = { ...doc, items };
  const change = cutDocument(paper, scene, ["g"], a, b).change!;
  expect(change.remove).toEqual(["a", "b"]);
  expect(change.add).toHaveLength(4);
  expect(change.add!.every(({item}) => item.parentId === group.id)).toBe(true);
  const history = commitDocumentChange(createDocumentHistory(scene), change);
  expect(history.present.items.at(-1)).toEqual(group);
  expect(undoDocument(history).present).toEqual(scene);
  expect(cutDocument(paper, scene, ["a"], a, b).change?.remove).toEqual(["a"]);
  const automatic = cutDocument(paper, {
    ...scene, items: [{ ...rect, id: "background" }, ...items],
  }, [], a, b);
  expect(automatic.targetGroupId).toBe("g");
  expect(automatic.change?.remove).toEqual(["a", "b"]);
});
it("ignores a partial crossing, hidden subtree and unrelated foreground while cutting a nested group", () => {
  const outer = { id: "outer", type: "group" as const, visible: true, transform: IDENTITY_MATRIX };
  const inner = { ...outer, id: "inner", parentId: outer.id };
  const hidden = { ...inner, id: "hidden", visible: false };
  const items = [
    { ...rect, parentId: inner.id }, inner,
    { ...rect, id: "wide", parentId: outer.id, size: { width: 200, height: 100 } },
    { ...rect, id: "invisible", parentId: hidden.id }, hidden, outer,
    { ...rect, id: "other" },
  ];
  const scene = { ...doc, items };
  const change = cutDocument(paper, scene, ["outer"], a, b).change!;
  expect(change.remove).toEqual(["a"]);
  expect(change.add!.map(({item}) => item.parentId)).toEqual(["inner", "inner"]);
  expect(applyDocumentChange(scene, change).items.slice(2)).toEqual(items.slice(1));
  expect(cutDocument(paper, scene, ["a", "wide"], a, b).change?.remove).toEqual(["a"]);
});
it("ignores incomplete and tangent cuts", () => {
  const cover = { ...rect, id: "cover", size: { width: 300, height: 200 },
    transform: { ...IDENTITY_MATRIX, e: -50 } };
  expect(cutDocument(paper, { ...doc, items: [rect, cover] }, [], a, b).change).toBeNull();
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
