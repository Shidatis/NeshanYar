import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type Point,
  type Rect,
  type SketchDocument,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { transformPoint } from "@/modules/dashboard/sketch/domain/transform/matrix";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import { resolveSketchVisualBounds } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import {
  measureTextLocalBounds,
  setTextLineMeasurer,
  setTextVerticalMeasurer,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { textDefinition } from "@/modules/dashboard/sketch/items/text/definition";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import {
  computeSelectionPivot,
  createSelectionPivotState,
  getItemGeometryCenter,
} from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPivot";

/**
 * E-42-B-Fix — text GeometryBounds keep the measured local origin
 * (Artistic ink above the first line box → local.y < 0) and get the full
 * transform; pivots use these bounds; VisualBounds stay a superset.
 */
const registry = createSketchOperationRegistry();
const INK_UP = 1.5;
const INK_DOWN = 0.6;

beforeEach(() => {
  setTextLineMeasurer(
    ({ text, fontSize }) => Array.from(text).length * fontSize * 0.5,
  );
  setTextVerticalMeasurer(({ text, fontSize }) => ({
    fontAscent: fontSize * 0.8,
    fontDescent: fontSize * 0.2,
    inkAscent: text.trim() ? fontSize * INK_UP : 0,
    inkDescent: text.trim() ? fontSize * INK_DOWN : 0,
  }));
});
afterEach(() => {
  setTextLineMeasurer(null);
  setTextVerticalMeasurer(null);
});

const affine = (deg: number, sx: number, sy: number, e: number, f: number) => {
  const r = (deg * Math.PI) / 180;
  return {
    a: Math.cos(r) * sx,
    b: Math.sin(r) * sx,
    c: -Math.sin(r) * sy,
    d: Math.cos(r) * sy,
    e,
    f,
  };
};
function text(
  id: string,
  value: string,
  transform = affine(0, 1, 1, 300, 200),
  frame?: { width: number; height: number },
): TextItem {
  return {
    ...(textDefinition.create({ id, center: { x: 0, y: 0 } }) as TextItem),
    text: value,
    fontSize: 20,
    letterSpacing: 0,
    mode: frame ? "paragraph" : "artistic",
    frame: frame ?? null,
    transform,
  };
}
const doc = (items: SketchItem[]): SketchDocument => ({
  id: "e42bfix",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name: "E-42-B-Fix",
  page: { width: 1200, height: 800 },
  displayUnit: "mm",
  customFonts: [],
  items,
});
function expected(local: Rect, t: TextItem["transform"]): Rect {
  const pts = [
    { x: local.x, y: local.y },
    { x: local.x + local.width, y: local.y },
    { x: local.x + local.width, y: local.y + local.height },
    { x: local.x, y: local.y + local.height },
  ].map((p) => transformPoint(t, p));
  const xs = pts.map((p) => p.x),
    ys = pts.map((p) => p.y);
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}
function close(a: Rect, b: Rect) {
  for (const k of ["x", "y", "width", "height"] as const)
    expect(a[k]).toBeCloseTo(b[k], 9);
}
function closePt(a: Point | null, b: Point) {
  expect(a).not.toBeNull();
  expect(a!.x).toBeCloseTo(b.x, 9);
  expect(a!.y).toBeCloseTo(b.y, 9);
}
const center = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });

describe("E-42-B-Fix text GeometryBounds", () => {
  it.each([
    ["Persian", "سلام دنیا"],
    ["English", "Hello World"],
    ["multi-line Persian", "سلام\nدنیای خوب\nسه"],
    ["multi-line English", "Hello\nWide World"],
  ])(
    "%s: measured origin + full transform (rotation, non-uniform scale)",
    (_, value) => {
      for (const t of [
        affine(0, 1, 1, 300, 200),
        affine(35, 1, 1, 300, 200),
        affine(-20, 1.7, 0.6, 50, 80),
      ]) {
        const item = text("t", value, t);
        const local = measureTextLocalBounds(item)!;
        expect(local.y).toBeLessThan(0);
        close(resolveSketchGeometryBounds(item), expected(local, t));
        // Single pivot = GeometryBounds center = transformed local center.
        closePt(
          getItemGeometryCenter(item),
          center(resolveSketchGeometryBounds(item)),
        );
        closePt(getItemGeometryCenter(item), transformPoint(t, center(local)));
      }
    },
  );

  it("Paragraph keeps its frame (overflowing lines do not grow the bounds)", () => {
    const t = affine(25, 1.2, 0.9, 100, 100);
    const short = text("p", "کوتاه", t, { width: 160, height: 60 });
    const long = text(
      "p",
      "این یک متن بسیار طولانی است که از قاب بیرون می‌زند ".repeat(6),
      t,
      { width: 160, height: 60 },
    );
    close(
      resolveSketchGeometryBounds(short),
      expected({ x: 0, y: 0, width: 160, height: 60 }, t),
    );
    close(
      resolveSketchGeometryBounds(long),
      resolveSketchGeometryBounds(short),
    );
  });

  it("geometry is outline-independent; VisualBounds (no outline) = geometry and ⊇ geometry with outline", () => {
    const base = text("t", "سلام\nدنیا", affine(30, 1, 1, 300, 200));
    const stroked = {
      ...base,
      stroke: {
        color: "#000",
        width: 6,
        join: "miter",
        miterLimit: 4,
        position: "outside",
        mode: "normal",
      },
    } as TextItem;
    close(
      resolveSketchGeometryBounds(stroked),
      resolveSketchGeometryBounds(base),
    );
    close(
      resolveSketchVisualBounds(base, { zoom: 1 })!,
      resolveSketchGeometryBounds(base),
    );
    const g = resolveSketchGeometryBounds(stroked);
    const v = resolveSketchVisualBounds(stroked, { zoom: 1 })!;
    expect(v.x).toBeLessThan(g.x);
    expect(v.y).toBeLessThan(g.y);
    expect(v.x + v.width).toBeGreaterThan(g.x + g.width);
    expect(v.y + v.height).toBeGreaterThan(g.y + g.height);
  });

  it("mixed text + shape selection: union bounds and common pivot at its center; stable across rotations; Undo / Redo", () => {
    const r = rectangleDefinition.create({
      id: "r",
      center: { x: 600, y: 400 },
      size: { width: 120, height: 80 },
    });
    const t = text("t", "Hello\nسلام", affine(10, 1.3, 1, 250, 220));
    const d0 = doc([t, r]);
    const ids = ["t", "r"];
    const union = getSelectionGeometryBounds(
      d0,
      ids,
      resolveSketchGeometryBounds,
    )!;
    const tb = resolveSketchGeometryBounds(t);
    expect(union.y).toBeCloseTo(Math.min(tb.y, 360), 9);
    const state = createSelectionPivotState();
    const pivot = state.getPivot(d0, ids)!;
    closePt(pivot, center(union));
    closePt(computeSelectionPivot(d0, ids), center(union));

    const store = createSketchDocumentStore(d0);
    let current = d0;
    for (const step of [45, 90]) {
      const change = registry.buildChange(
        "rotate-selection",
        { document: current, selectedIds: ids },
        { center: state.getPivot(current, ids)!, angleDegrees: step },
      )!;
      store.getState().applyChange(change);
      const next = store.getState().getDocument();
      state.recordRotation(next, ids, pivot);
      current = next;
      closePt(state.getPivot(current, ids), pivot);
    }
    store.getState().undo();
    store.getState().undo();
    expect(store.getState().getDocument()).toBe(d0);
    closePt(state.getPivot(d0, ids), pivot);
    store.getState().redo();
    store.getState().redo();
    closePt(state.getPivot(store.getState().getDocument(), ids), pivot);
    // Rotating the text alone about its own center keeps that center.
    const single = computeSelectionPivot(d0, ["t"])!;
    const rotated = applyDocumentChange(
      d0,
      registry.buildChange(
        "rotate-selection",
        { document: d0, selectedIds: ["t"] },
        { center: single, angleDegrees: 63 },
      )!,
    );
    closePt(computeSelectionPivot(rotated, ["t"]), single);
  });
});
