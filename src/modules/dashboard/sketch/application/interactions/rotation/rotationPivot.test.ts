import { vi } from "vitest";
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type Point,
  type SketchDocument,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon/definition";
import { starDefinition } from "@/modules/dashboard/sketch/items/star/definition";
import { textDefinition } from "@/modules/dashboard/sketch/items/text/definition";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import {
  getTextLineAdvance,
  measureTextLocalBounds,
  setTextLineMeasurer,
  setTextVerticalMeasurer,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import SketchTextGraphic from "@/modules/dashboard/sketch/workspace/canvas/render/SketchTextGraphic";

import {
  computeSelectionPivot,
  createSelectionPivotState,
  getItemGeometryCenter,
  hasSameItemGeometry,
  toDocumentPoint,
} from "./rotationPivot";
import { beginRotationDrag, getRotationDragChange } from "./rotationDrag";
import { createRotationPointerController } from "./rotationPointer";
import { editorDeltaToSvgDelta, getItemEditorRotation } from "./rotationAngle";

const registry = createSketchOperationRegistry();

function doc(items: SketchItem[]): SketchDocument {
  return {
    id: "t151",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "T-151",
    page: { width: 1200, height: 800 },
    displayUnit: "mm",
    customFonts: [],
    items,
  };
}

function rotate(
  document: SketchDocument,
  ids: readonly string[],
  center: Point,
  svgDegrees: number,
): SketchDocument {
  const change = registry.buildChange(
    "rotate-selection",
    { document, selectedIds: [...ids] },
    { center, angleDegrees: svgDegrees },
  );
  // A full turn is an identity rotation: no change is built.
  if (svgDegrees % 360 === 0)
    return change ? applyDocumentChange(document, change) : document;
  expect(change).not.toBeNull();
  return applyDocumentChange(document, change!);
}

function aabbCenter(document: SketchDocument, ids: readonly string[]): Point {
  const b = getSelectionGeometryBounds(
    document,
    ids,
    resolveSketchGeometryBounds,
  )!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

function expectPoint(actual: Point | null, expected: Point, digits = 9) {
  expect(actual).not.toBeNull();
  expect(actual!.x).toBeCloseTo(expected.x, digits);
  expect(actual!.y).toBeCloseTo(expected.y, digits);
}

const pointAround = (pivot: Point, svgDeg: number, r = 150): Point => ({
  x: pivot.x + r * Math.cos((svgDeg * Math.PI) / 180),
  y: pivot.y + r * Math.sin((svgDeg * Math.PI) / 180),
});

const rect = () =>
  rectangleDefinition.create({
    id: "rect",
    center: { x: 200, y: 200 },
    size: { width: 160, height: 60 },
  });
const triangle = () =>
  createPolygonItem(
    { id: "tri", center: { x: 500, y: 300 }, size: { width: 90, height: 140 } },
    3,
  );
const star = () =>
  starDefinition.create({
    id: "star",
    center: { x: 800, y: 260 },
    size: { width: 120, height: 80 },
  });
const text = () =>
  textDefinition.create({ id: "text", center: { x: 300, y: 500 } });

describe("T-151 rotation pivot — single item", () => {
  it.each([
    ["rectangle", rect],
    ["triangle", triangle],
    ["star", star],
    ["text", text],
  ])(
    "%s: pivot is the geometric center and does not move when rotated",
    (_, make) => {
      const item = make();
      const d0 = doc([item]);
      const pivot = computeSelectionPivot(d0, [item.id])!;

      // At 0° the geometric center equals the GeometryBounds center.
      expectPoint(pivot, aabbCenter(d0, [item.id]));

      let d = d0;
      for (const step of [45, 90, 180, 360, 37]) {
        d = rotate(d, [item.id], computeSelectionPivot(d, [item.id])!, step);
        expectPoint(computeSelectionPivot(d, [item.id]), pivot);
      }
    },
  );

  it("triangle / star: pivot differs from the rotated AABB center (old drift)", () => {
    for (const item of [triangle(), star()]) {
      const d0 = doc([item]);
      const pivot = computeSelectionPivot(d0, [item.id])!;
      const d1 = rotate(d0, [item.id], pivot, 30);
      const aabb = aabbCenter(d1, [item.id]);
      expect(Math.hypot(aabb.x - pivot.x, aabb.y - pivot.y)).toBeGreaterThan(
        0.5,
      );
      expectPoint(computeSelectionPivot(d1, [item.id]), pivot);
    }
  });

  it("outline width does not change the pivot", () => {
    const base = triangle();
    const thick = {
      ...base,
      stroke: { ...base.stroke!, width: 25, mode: "normal" },
    } as SketchItem;
    expectPoint(getItemGeometryCenter(thick), getItemGeometryCenter(base)!);
  });

  it("mouse rotation equals numeric rotation (same pivot, matrix and angle)", () => {
    const item = triangle();
    const d0 = doc([item]);
    const pivot = computeSelectionPivot(d0, [item.id])!;

    // Pointer from 0° to -90° (SVG) = +90° editor (counter-clockwise).
    const drag = beginRotationDrag(d0, [item.id], pointAround(pivot, 0), {
      pivotDoc: pivot,
    })!;
    const mouse = applyDocumentChange(
      d0,
      getRotationDragChange(drag, pointAround(pivot, -90))!,
    );

    const numericChange = registry.buildChange(
      "set-shape-property",
      { document: d0, selectedIds: [item.id] },
      { property: "rotation", value: 90 },
    );
    const numeric = applyDocumentChange(d0, numericChange!);

    const m = mouse.items[0];
    const n = numeric.items[0];
    for (const k of ["a", "b", "c", "d", "e", "f"] as const) {
      expect(m.transform[k]).toBeCloseTo(n.transform[k], 9);
    }
    expect(getItemEditorRotation(m)).toBeCloseTo(90, 9);
    expect(getItemEditorRotation(n)).toBeCloseTo(90, 9);
  });
});

describe("T-151 rotation pivot — multi-selection", () => {
  function multiDoc() {
    const r = rotate(doc([rect()]), ["rect"], { x: 200, y: 200 }, -30).items[0];
    const t = rotate(doc([triangle()]), ["tri"], { x: 500, y: 300 }, 75)
      .items[0];
    return doc([r, t, star(), text()]);
  }
  const ids = ["rect", "tri", "star"];

  it("pivot is the selection-start GeometryBounds center and stays across 45/90/180/360", () => {
    const state = createSelectionPivotState();
    const d0 = multiDoc();
    const start = state.getPivot(d0, ids)!;
    expectPoint(start, aabbCenter(d0, ids));

    let d = d0;
    for (const step of [45, 90, 180, 360]) {
      const pivot = state.getPivot(d, ids)!;
      expectPoint(pivot, start);
      const next = rotate(d, ids, pivot, step);
      state.recordRotation(next, ids, pivot);
      d = next;
    }
    expectPoint(state.getPivot(d, ids), start);
    // The live AABB has moved (the old code re-centred on it → drift).
    const aabb = aabbCenter(d, ids);
    expect(Math.hypot(aabb.x - start.x, aabb.y - start.y)).toBeGreaterThan(0.5);
  });

  it("rotations summing to 360° restore every object (no centre drift)", () => {
    const state = createSelectionPivotState();
    const d0 = multiDoc();
    let d = d0;
    for (const step of [45, 90, 180, 45]) {
      const pivot = state.getPivot(d, ids)!;
      const next = rotate(d, ids, pivot, step);
      state.recordRotation(next, ids, pivot);
      d = next;
    }
    for (const id of ids) {
      const a = d0.items.find((i) => i.id === id)!;
      const b = d.items.find((i) => i.id === id)!;
      for (const k of ["a", "b", "c", "d", "e", "f"] as const) {
        expect(b.transform[k]).toBeCloseTo(a.transform[k], 8);
      }
    }
  });

  it("drag and numeric multi rotation share the pivot and produce the same result", () => {
    const state = createSelectionPivotState();
    const d0 = multiDoc();
    const pivot = state.getPivot(d0, ids)!;

    const drag = beginRotationDrag(d0, ids, pointAround(pivot, 0), {
      pivotDoc: pivot,
    })!;
    expectPoint(drag.center, pivot);
    const mouse = applyDocumentChange(
      d0,
      getRotationDragChange(drag, pointAround(pivot, -40))!,
    );

    // Numeric path (SketchPage): common delta, editor → SVG.
    const numeric = rotate(
      d0,
      ids,
      state.getPivot(d0, ids)!,
      editorDeltaToSvgDelta(40),
    );

    for (const id of ids) {
      const m = mouse.items.find((i) => i.id === id)!;
      const n = numeric.items.find((i) => i.id === id)!;
      for (const k of ["a", "b", "c", "d", "e", "f"] as const) {
        expect(m.transform[k]).toBeCloseTo(n.transform[k], 9);
      }
    }
  });

  it("move recomputes, non-geometry change preserves, selection change recomputes", () => {
    const state = createSelectionPivotState();
    const d0 = multiDoc();
    const pivot = state.getPivot(d0, ids)!;
    const d1 = rotate(d0, ids, pivot, 45);
    state.recordRotation(d1, ids, pivot);

    // Colour change → same pivot.
    const recolored = {
      ...d1,
      items: d1.items.map((i) =>
        i.id === "rect" ? { ...i, fill: "#f00" } : i,
      ),
    } as SketchDocument;
    state.preserve(d1, recolored, ids);
    expectPoint(state.getPivot(recolored, ids), pivot);

    // Move → recomputed from the moved geometry.
    const moved = {
      ...d1,
      items: d1.items.map((i) =>
        ids.includes(i.id)
          ? { ...i, transform: { ...i.transform, e: i.transform.e + 10 } }
          : i,
      ),
    } as SketchDocument;
    state.preserve(d1, moved, ids);
    expectPoint(state.getPivot(moved, ids), aabbCenter(moved, ids));

    // Selection change → recomputed (even on the rotated document).
    state.getPivot(d1, ["rect", "tri"]);
    expectPoint(state.getPivot(d1, ids), aabbCenter(d1, ids));
  });
});

describe("T-151 rotation pivot — drag session", () => {
  it.each([0.5, 1, 2, 4])(
    "pivot fixed through every preview and after commit at zoom %s",
    (zoom) => {
      const state = createSelectionPivotState();
      const ids = ["rect", "tri"];
      const d0 = doc([rect(), triangle()]);
      const pivot = state.getPivot(d0, ids)!;
      const offset = { x: 37, y: -12 };
      // screen = offset + doc × zoom → doc = (screen − offset) / zoom
      const viaScreen = (p: Point): Point => {
        const s = { x: offset.x + p.x * zoom, y: offset.y + p.y * zoom };
        return { x: (s.x - offset.x) / zoom, y: (s.y - offset.y) / zoom };
      };

      const controller = createRotationPointerController();
      expect(
        controller.start(d0, ids, viaScreen(pointAround(pivot, 10)), 1, {
          pivotDoc: pivot,
        }),
      ).toBe(true);

      for (const deg of [20, 60, 120, 200, 300]) {
        const preview = controller.preview(
          1,
          viaScreen(pointAround(pivot, deg)),
        )!;
        expectPoint(controller.getPivot(), pivot);
        // Pivot is not the live preview AABB centre.
        expect(preview).not.toBe(d0);
      }

      const store = createSketchDocumentStore(d0);
      const pastBefore = store.getState().history.past.length;
      const change = controller.finish(1, viaScreen(pointAround(pivot, 100)))!;
      expect(controller.getPivot()).toBeNull();
      store.getState().applyChange(change);
      const after = store.getState().getDocument();
      state.recordRotation(after, ids, pivot);

      expect(store.getState().history.past.length).toBe(pastBefore + 1);
      expectPoint(state.getPivot(after, ids), pivot);

      // Expected angle: 90° SVG around the pivot (zoom-independent).
      const expected = rotate(d0, ids, pivot, 90);
      for (let i = 0; i < 2; i++) {
        for (const k of ["a", "b", "c", "d", "e", "f"] as const) {
          expect(after.items[i].transform[k]).toBeCloseTo(
            expected.items[i].transform[k],
            9,
          );
        }
      }

      // Undo / Redo restore documents and their pivots.
      store.getState().undo();
      expect(store.getState().getDocument()).toBe(d0);
      expectPoint(state.getPivot(d0, ids), pivot);
      store.getState().redo();
      expect(store.getState().getDocument()).toBe(after);
      expectPoint(state.getPivot(after, ids), pivot);
    },
  );

  it("Escape / cancel clears the session; finish after cancel is a no-op", () => {
    const d0 = doc([rect()]);
    const pivot = computeSelectionPivot(d0, ["rect"])!;
    const controller = createRotationPointerController();
    expect(
      controller.start(d0, ["rect"], pointAround(pivot, 0), 3, {
        pivotDoc: pivot,
      }),
    ).toBe(true);
    controller.preview(3, pointAround(pivot, 50));
    expect(controller.cancel(3)).toBe(true);
    expect(controller.isActive()).toBe(false);
    expect(controller.getPivot()).toBeNull();
    expect(controller.finish(3, pointAround(pivot, 50))).toBeNull();
    expect(controller.preview(3, pointAround(pivot, 60))).toBeNull();
  });
});

describe("T-151b explicit pivot input", () => {
  it("a bbox / Rect cannot be passed as the pivot (compile-time) and pivotDoc is used as given", () => {
    const d0 = doc([rect(), triangle()]);
    const ids = ["rect", "tri"];
    const bbox = getSelectionGeometryBounds(
      d0,
      ids,
      resolveSketchGeometryBounds,
    )!;
    // @ts-expect-error — positional Rect (the old visualBounds slot) is rejected.
    expect(beginRotationDrag(d0, ids, { x: 0, y: 0 }, bbox)).toBeNull();
    // @ts-expect-error — an unbranded point is not a DocumentPoint.
    beginRotationDrag(d0, ids, { x: 0, y: 0 }, { pivotDoc: { x: 1, y: 2 } });
    const controller = createRotationPointerController();
    // @ts-expect-error — same for the pointer controller.
    expect(controller.start(d0, ids, { x: 0, y: 0 }, 1, bbox)).toBe(false);

    const pivotDoc = toDocumentPoint({ x: 333, y: 444 })!;
    const drag = beginRotationDrag(d0, ids, { x: 0, y: 0 }, { pivotDoc })!;
    expect(drag.center).toEqual({ x: 333, y: 444 });
    expect(toDocumentPoint({ x: NaN, y: 0 })).toBeNull();
  });
});

describe("T-151b text center vs Renderer placement", () => {
  // Deterministic metrics with ink ABOVE the first line box and BELOW the
  // last one (tall marks / deep descenders), so local.y < 0.
  const advance = (text: string, fontSize: number) =>
    Array.from(text).length * fontSize * 0.5;
  const INK_UP = 1.5;
  const INK_DOWN = 0.6;
  afterEach(() => {
    setTextLineMeasurer(null);
    setTextVerticalMeasurer(null);
  });
  function install() {
    setTextLineMeasurer(({ text, fontSize }) => advance(text, fontSize));
    setTextVerticalMeasurer(({ text, fontSize }) => ({
      fontAscent: fontSize * 0.8,
      fontDescent: fontSize * 0.2,
      inkAscent: text.trim() ? fontSize * INK_UP : 0,
      inkDescent: text.trim() ? fontSize * INK_DOWN : 0,
    }));
  }
  const cos = Math.cos(0.7);
  const sin = Math.sin(0.7);
  const transform = {
    a: 1.5 * cos,
    b: 1.5 * sin,
    c: -0.8 * sin,
    d: 0.8 * cos,
    e: 300,
    f: 200,
  };
  const textItem = (
    text: string,
    frame?: { width: number; height: number },
  ): TextItem => ({
    ...(textDefinition.create({ id: "t", center: { x: 0, y: 0 } }) as TextItem),
    text,
    fontSize: 20,
    letterSpacing: 0,
    mode: frame ? "paragraph" : "artistic",
    frame: frame ?? null,
    transform,
  });

  /** Local box of what SketchTextGraphic actually draws (parsed markup). */
  function rendererBox(item: TextItem) {
    const html = renderToStaticMarkup(
      createElement(SketchTextGraphic, { item }),
    );
    const m = /transform="matrix\(([^)]+)\)"/.exec(html)!;
    const [a, b, c, d, e, f] = m[1].split(/[ ,]+/).map(Number);
    const clip =
      /<clipPath[^>]*><rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/.exec(
        html,
      );
    const ink = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
    let lines = 0;
    for (const t of html.matchAll(/<text([^>]*)>([^<]*)<\/text>/g)) {
      lines++;
      const attr = (n: string) => new RegExp(` ${n}="([^"]+)"`).exec(t[1])![1];
      const x = Number(attr("x"));
      const y = Number(attr("y"));
      const anchor = attr("text-anchor");
      const dir = attr("direction");
      // RTL start / LTR end: the line ends at x (right aligned).
      expect(dir === "rtl" ? anchor === "start" : anchor === "end").toBe(true);
      const w = advance(t[2], item.fontSize);
      ink.l = Math.min(ink.l, x - w);
      ink.r = Math.max(ink.r, x);
      ink.t = Math.min(ink.t, y - item.fontSize * INK_UP);
      ink.b = Math.max(ink.b, y + item.fontSize * INK_DOWN);
    }
    return {
      matrix: { a, b, c, d, e, f },
      clip: clip && clip.slice(1).map(Number),
      ink,
      lines,
    };
  }
  const apply = (
    mt: { a: number; b: number; c: number; d: number; e: number; f: number },
    p: Point,
  ) => ({
    x: mt.a * p.x + mt.c * p.y + mt.e,
    y: mt.b * p.x + mt.d * p.y + mt.f,
  });

  it.each([
    ["Artistic RTL", "سلام\nدنیای خوب"],
    ["Artistic LTR", "Hello\nWide World"],
  ])(
    "%s: pivot = Renderer box center (ink above / below the line boxes)",
    (_, text) => {
      install();
      const item = textItem(text);
      const r = rendererBox(item);
      const local = measureTextLocalBounds(item)!;
      // Bounds hug what is drawn: left/right/top = the drawn ink; bottom =
      // max(ink, line boxes) (the editor box).
      expect(local.x).toBeCloseTo(r.ink.l, 9);
      expect(local.x + local.width).toBeCloseTo(r.ink.r, 9);
      expect(local.y).toBeCloseTo(r.ink.t, 9);
      expect(local.y).toBeLessThan(0);
      expect(local.y + local.height).toBeCloseTo(
        Math.max(r.ink.b, r.lines * getTextLineAdvance(item.fontSize)),
        9,
      );
      const expected = apply(r.matrix, {
        x: local.x + local.width / 2,
        y: local.y + local.height / 2,
      });
      expectPoint(getItemGeometryCenter(item), expected);
      // The old (origin-less) center was off by the ink offset.
      const old = apply(r.matrix, { x: local.width / 2, y: local.height / 2 });
      expect(
        Math.hypot(old.x - expected.x, old.y - expected.y),
      ).toBeGreaterThan(1);
    },
  );

  it.each([
    ["Paragraph RTL", "سلام دنیا این یک متن پاراگراف است"],
    ["Paragraph LTR", "Hello world this is a paragraph text"],
  ])("%s: pivot = center of the Renderer's frame clip", (_, text) => {
    install();
    const item = textItem(text, { width: 180, height: 90 });
    const r = rendererBox(item);
    expect(r.clip).toEqual([0, 0, 180, 90]);
    expectPoint(getItemGeometryCenter(item), apply(r.matrix, { x: 90, y: 45 }));
  });

  it("text pivot stays fixed through rotations (Renderer-consistent center)", () => {
    install();
    const item = textItem("سلام\nدنیا");
    const d0 = doc([item]);
    const pivot = computeSelectionPivot(d0, ["t"])!;
    let d = d0;
    for (const step of [45, 90, 180, 37]) {
      d = rotate(d, ["t"], computeSelectionPivot(d, ["t"])!, step);
      expectPoint(computeSelectionPivot(d, ["t"]), pivot);
    }
  });
});

describe("T-151b retained pivot: appearance vs geometry changes", () => {
  const ids = ["rect", "text"];
  function rotatedState() {
    const state = createSelectionPivotState();
    const d0 = doc([
      rect(),
      textDefinition.create({ id: "text", center: { x: 420, y: 330 } }),
    ]);
    const pivot = state.getPivot(d0, ids)!;
    const d1 = rotate(d0, ids, pivot, 40);
    state.recordRotation(d1, ids, pivot);
    // Retained pivot differs from a fresh computation on the rotated doc.
    const fresh = computeSelectionPivot(d1, ids)!;
    expect(Math.hypot(fresh.x - pivot.x, fresh.y - pivot.y)).toBeGreaterThan(
      0.5,
    );
    return { state, d1, pivot };
  }
  const withText = (
    d: SketchDocument,
    patch: (t: TextItem) => TextItem,
  ): SketchDocument => ({
    ...d,
    items: d.items.map((i) => (i.type === "text" ? patch(i as TextItem) : i)),
  });

  it.each([
    ["fill", (t: TextItem) => ({ ...t, fill: "#ff0000" })],
    [
      "stroke",
      (t: TextItem) =>
        ({
          ...t,
          stroke: {
            color: "#00f",
            width: 3,
            join: "miter",
            miterLimit: 4,
            position: "outside",
            mode: "normal",
          },
        }) as TextItem,
    ],
    [
      "charFills",
      (t: TextItem) => ({ ...t, charFills: Array.from(t.text, () => "#0f0") }),
    ],
    ["name", (t: TextItem) => ({ ...t, name: "renamed" })],
  ])("text %s change keeps the retained pivot", (_, patch) => {
    const { state, d1, pivot } = rotatedState();
    const d2 = withText(d1, patch as (t: TextItem) => TextItem);
    expect(hasSameItemGeometry(d1.items[1], d2.items[1])).toBe(true);
    state.preserve(d1, d2, ids);
    expectPoint(state.getPivot(d2, ids), pivot);
  });

  it.each([
    ["content", (t: TextItem) => ({ ...t, text: t.text + " بیشتر" })],
    ["fontSize", (t: TextItem) => ({ ...t, fontSize: t.fontSize * 2 })],
    ["fontFamily", (t: TextItem) => ({ ...t, fontFamily: "Arial" })],
    ["letterSpacing", (t: TextItem) => ({ ...t, letterSpacing: 5 })],
    [
      "mode + frame",
      (t: TextItem) =>
        ({
          ...t,
          mode: "paragraph",
          frame: { width: 200, height: 80 },
        }) as TextItem,
    ],
    [
      "transform",
      (t: TextItem) => ({
        ...t,
        transform: { ...t.transform, e: t.transform.e + 10 },
      }),
    ],
  ])("text %s change recomputes the pivot", (_, patch) => {
    const { state, d1, pivot } = rotatedState();
    const d2 = withText(d1, patch as (t: TextItem) => TextItem);
    expect(hasSameItemGeometry(d1.items[1], d2.items[1])).toBe(false);
    state.preserve(d1, d2, ids);
    const got = state.getPivot(d2, ids)!;
    expectPoint(got, computeSelectionPivot(d2, ids)!);
    expect(Math.hypot(got.x - pivot.x, got.y - pivot.y)).toBeGreaterThan(0.5);
  });

  it("frame size change on a Paragraph recomputes; shape outline change keeps", () => {
    const para = {
      ...(textDefinition.create({
        id: "text",
        center: { x: 0, y: 0 },
      }) as TextItem),
      mode: "paragraph" as const,
      frame: { width: 100, height: 50 },
    };
    expect(
      hasSameItemGeometry(para, { ...para, frame: { width: 120, height: 50 } }),
    ).toBe(false);
    const r = rect();
    expect(
      hasSameItemGeometry(r, {
        ...r,
        stroke: { ...r.stroke!, width: 30 },
      } as SketchItem),
    ).toBe(true);
    expect(
      hasSameItemGeometry(r, {
        ...r,
        size: { width: 1, height: 1 },
      } as SketchItem),
    ).toBe(false);
  });
});

// These geometry tests use a font whose coverage has already been checked.
vi.mock("@/modules/dashboard/sketch/workspace/canvas/render/useFontCoverage", () => ({ useFontCoverage: () => ({ status: "ready", missing: [] }) }));
