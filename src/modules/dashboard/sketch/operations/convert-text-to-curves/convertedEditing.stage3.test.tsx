import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import svgpath from "svgpath";

import {
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type EditableVectorItem,
  type Matrix2D,
  type Point,
  type Rect,
  type SketchDocument,
  type SketchItem,
  type Stroke,
} from "@/modules/dashboard/sketch/domain/documents";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  copySketchSelection,
  duplicateSketchSelection,
  pasteSketchClipboard,
} from "@/modules/dashboard/sketch/application/clipboard/clipboardActions";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import { resolveSketchVisualBounds } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { transformPoint } from "@/modules/dashboard/sketch/domain/transform/matrix";
import { hitTestDocument, hitTestItem } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import { getItemGeometryCenter } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPivot";
import {
  beginCornerResizeDrag,
  getCornerResizeDragChange,
} from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizeDrag";
import { toDesignNextBoxes } from "@/modules/dashboard/sketch/commands/export/designNextAdapter";
import SketchVectorGraphic from "@/modules/dashboard/sketch/workspace/canvas/render/SketchVectorGraphic";

/**
 * Stage 3 — editing objects produced by Convert to Curves (EditableVectorItem):
 * Selection / Move / Resize / Stretch / Rotate / Flip / Fill / Stroke
 * (Inside / Outside / Hairline) / Reset Appearance / Copy / Paste / Duplicate /
 * Delete / layer order / Visibility / Undo / Redo / Geometry & Visual Bounds /
 * Hit Testing / SVG Export model. Geometry stays in local path data; every
 * edit is an affine transform or an appearance field (DesignNext svg box model).
 */
const registry = createSketchOperationRegistry();

// Two glyph-like contours: a curved "O" with a hole and a straight "L".
const O =
  "M50 0C77.6 0 100 22.4 100 50C100 77.6 77.6 100 50 100C22.4 100 0 77.6 0 50C0 22.4 22.4 0 50 0Z" +
  "M50 20C33.4 20 20 33.4 20 50C20 66.6 33.4 80 50 80C66.6 80 80 66.6 80 50C80 33.4 66.6 20 50 20Z";
const L = "M120 0L140 0L140 80L190 80L190 100L120 100Z";
const normal = (width: number, position: Stroke["position"], join: Stroke["join"] = "miter"): Stroke =>
  ({ color: "#123456", width, join, miterLimit: 4, position, mode: "normal" });

function vector(id = "V", transform: Matrix2D = { ...IDENTITY_MATRIX, e: 200, f: 150 }, stroke: Stroke | null = normal(6, "outside")): EditableVectorItem {
  return {
    id,
    type: "svg",
    name: "متن",
    visible: true,
    parentId: null,
    transform,
    markup: "<svg/>",
    viewBox: { x: 0, y: 0, width: 190, height: 100 },
    geometryPaths: [O, L],
    fill: "#ff0000",
    stroke,
    vectorPaths: [
      { d: O, fill: "#ff0000" },
      { d: L, fill: "#00aa00" },
    ],
    clipFrame: null,
  } as EditableVectorItem;
}
const rect = (id: string, e: number): SketchItem =>
  ({ id, type: "rectangle", visible: true, fill: "#000", stroke: null, size: { width: 50, height: 50 }, transform: { ...IDENTITY_MATRIX, e, f: 0 } }) as SketchItem;
const doc = (items: SketchItem[]): SketchDocument => ({
  id: "s3", name: "Stage 3", schemaVersion: SKETCH_SCHEMA_VERSION, page: { width: 1000, height: 800 },
  displayUnit: "mm", customFonts: [], items,
});
const apply = (d: SketchDocument, id: string, payload: unknown, selectedIds = ["V"]) =>
  applyDocumentChange(d, registry.buildChange(id, { document: d, selectedIds }, payload)!);
const get = (d: SketchDocument, id = "V") => d.items.find((i) => i.id === id) as EditableVectorItem;

/** Independent reference: densely sampled curve points, mapped by the matrix. */
function sampledBounds(paths: string[], m: Matrix2D): Rect {
  const pts: Point[] = [];
  for (const d of paths) {
    let cur = { x: 0, y: 0 };
    svgpath(d).abs().iterate((s) => {
      const [t, ...v] = s as [string, ...number[]];
      if (t === "M" || t === "L") cur = { x: v[0], y: v[1] };
      if (t === "C") {
        const p = [cur, { x: v[0], y: v[1] }, { x: v[2], y: v[3] }, { x: v[4], y: v[5] }];
        for (let i = 0; i <= 2000; i++) {
          const k = i / 2000, u = 1 - k;
          pts.push({ x: u*u*u*p[0].x + 3*u*u*k*p[1].x + 3*u*k*k*p[2].x + k*k*k*p[3].x, y: u*u*u*p[0].y + 3*u*u*k*p[1].y + 3*u*k*k*p[2].y + k*k*k*p[3].y });
        }
        cur = p[3];
      }
      pts.push(cur);
    });
  }
  const w = pts.map((p) => transformPoint(m, p));
  const xs = w.map((p) => p.x), ys = w.map((p) => p.y);
  return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
}
function near(a: Rect, b: Rect, eps: number) {
  for (const k of ["x", "y", "width", "height"] as const) expect(Math.abs(a[k] - b[k]), k).toBeLessThanOrEqual(eps);
}

describe("Stage 3: converted objects — transforms keep real geometry", () => {
  const d0 = doc([rect("R0", 0), vector(), rect("R1", 600)]);

  it("geometry bounds are the real path bounds (not the viewBox) under any affine map", () => {
    for (const m of [
      { ...IDENTITY_MATRIX, e: 200, f: 150 },
      { a: 2, b: 0, c: 0, d: 0.5, e: 10, f: 20 },
      { a: Math.cos(0.6), b: Math.sin(0.6), c: -Math.sin(0.6), d: Math.cos(0.6), e: 300, f: 100 },
      { a: -1, b: 0, c: 0.4, d: 1, e: 300, f: 100 },
    ]) {
      near(resolveSketchGeometryBounds(vector("V", m)), sampledBounds([O, L], m), 1e-3);
    }
  });

  it("move / resize / stretch / rotate / flip change only the transform", () => {
    const moved = apply(d0, "move-selection", { dx: 12.5, dy: -7 });
    expect(get(moved).transform).toMatchObject({ e: 212.5, f: 143 });
    const rotated = apply(d0, "rotate-selection", { center: getItemGeometryCenter(get(d0))!, angleDegrees: 33 });
    const flipped = apply(d0, "mirror-selection", { axis: "horizontal" });
    for (const d of [moved, rotated, flipped]) {
      const v = get(d);
      expect(v.vectorPaths).toEqual(get(d0).vectorPaths);
      expect(v.geometryPaths).toEqual([O, L]);
      expect(v.stroke).toEqual(get(d0).stroke);
      near(resolveSketchGeometryBounds(v), sampledBounds([O, L], v.transform), 1e-3);
    }
    // Rotation keeps the geometric centre; flip keeps the bounds.
    const c0 = getItemGeometryCenter(get(d0))!, c1 = getItemGeometryCenter(get(rotated))!;
    expect(Math.hypot(c0.x - c1.x, c0.y - c1.y)).toBeLessThan(1e-9);
    near(resolveSketchGeometryBounds(get(flipped)), resolveSketchGeometryBounds(get(d0)), 1e-9);
    expect(get(flipped).transform.a).toBeLessThan(0);
  });

  it("corner resize and side stretch follow the pointer with the painted envelope (Inside / Outside / Hairline)", () => {
    for (const stroke of [normal(6, "outside"), normal(6, "inside"), { ...normal(0.288, "outside"), mode: "hairline" as const }]) {
      for (const zoom of [0.5, 1, 4]) {
        const d = doc([vector("V", { a: Math.cos(0.4), b: Math.sin(0.4), c: -Math.sin(0.4), d: Math.cos(0.4), e: 300, f: 100 }, stroke)]);
        const resolve = (i: SketchItem) => resolveSketchVisualBounds(i, { zoom })!;
        for (const handle of ["bottom-right", "right"] as const) {
          const frame = getSelectionGeometryBounds(d, ["V"], resolve)!;
          const start = handle === "right" ? { x: frame.x + frame.width, y: frame.y + frame.height / 2 } : { x: frame.x + frame.width, y: frame.y + frame.height };
          const drag = beginCornerResizeDrag(d, ["V"], handle, resolve, start, 0.5 / zoom)!;
          const after = applyDocumentChange(d, getCornerResizeDragChange(drag, { x: start.x + 37, y: start.y + 19 })!);
          const b = getSelectionGeometryBounds(after, ["V"], resolve)!;
          expect(Math.abs(b.x + b.width - (start.x + 37))).toBeLessThanOrEqual(0.05);
          if (handle === "bottom-right") expect(Math.abs(b.y + b.height - (start.y + 19))).toBeLessThanOrEqual(0.05);
          else expect(Math.abs(b.height - frame.height)).toBeLessThanOrEqual(0.05);
          expect(get(after).vectorPaths).toEqual(get(d).vectorPaths);
          expect(get(after).stroke).toEqual(stroke);
        }
      }
    }
  });
});

describe("Stage 3: VisualBounds from real path geometry", () => {
  it("straight contours: exact miter / bevel / round extents, anisotropic local stroke", () => {
    const square = "M0 0L100 0L100 60L0 60Z";
    const item = (stroke: Stroke, t: Matrix2D) => ({ ...vector("S", t, stroke), geometryPaths: [square], vectorPaths: [{ d: square, fill: "#f00" }] });
    // a = 2, d = 0.5: local width = 10 / 2 = 5 → x reach 10, y reach 2.5 (DesignNext stroke model).
    expect(resolveSketchVisualBounds(item(normal(10, "outside"), { ...IDENTITY_MATRIX, a: 2, d: 0.5 }), { zoom: 1 })).toEqual({ x: -10, y: -2.5, width: 220, height: 35 });
    expect(resolveSketchVisualBounds(item(normal(10, "inside"), { ...IDENTITY_MATRIX, a: 2, d: 0.5 }), { zoom: 1 })).toEqual({ x: 0, y: 0, width: 200, height: 30 });
    // 45° rotation: miter tip at r·√2 per corner; bevel stops at the edge offsets.
    const r45 = { a: Math.SQRT1_2, b: Math.SQRT1_2, c: -Math.SQRT1_2, d: Math.SQRT1_2, e: 0, f: 0 };
    const miter = resolveSketchVisualBounds(item(normal(10, "outside"), r45), { zoom: 1 })!;
    const bevel = resolveSketchVisualBounds(item(normal(10, "outside", "bevel"), r45), { zoom: 1 })!;
    const round = resolveSketchVisualBounds(item(normal(10, "outside", "round"), r45), { zoom: 1 })!;
    const geo = resolveSketchGeometryBounds(item(normal(10, "outside"), r45));
    expect(miter.width).toBeCloseTo(geo.width + 2 * 10 * Math.SQRT2, 9);
    expect(round.width).toBeCloseTo(geo.width + 20, 9);
    expect(bevel.width).toBeCloseTo(geo.width + 2 * 10 * Math.SQRT1_2, 9);
  });

  it("relative glyph data that closes a float-noise distance off its start adds no bogus miter tip", () => {
    // A real Vazirmatn contour ("…c…z" in relative units): its last point lands
    // ~1e-14 from the start, which is not an edge and must not produce a join.
    const glyph = "M5.707,42.79737c-1.492,-1.469 -2.238,-3.899 -2.238,-7.29v-22.523h3.961v22.547c0,1.984 0.414,3.355 1.242,4.113c0.828,0.758 2.015,1.137 3.562,1.137h3.188c2.328,0 3.969,-0.34 4.922,-1.02c0.953,-0.679 1.437,-1.957 1.453,-3.832c0,-0.765 -0.02,-1.562 -0.059,-2.39c-0.039,-0.828 -0.082,-1.609 -0.129,-2.344l3.844,-0.445l0.375,5.789c0.187,2.828 1.672,4.242 4.453,4.242h2.367c1.813,0 3.141,-0.418 3.985,-1.254c0.843,-0.836 1.265,-2.238 1.265,-4.207c0,-0.922 -0.078,-1.988 -0.234,-3.199c-0.156,-1.211 -0.367,-2.372 -0.633,-3.481l3.844,-0.937c0.359,1.219 0.621,2.496 0.785,3.832c0.164,1.336 0.246,2.574 0.246,3.715c0,3.141 -0.773,5.551 -2.32,7.23c-1.547,1.68 -3.859,2.52 -6.938,2.52h-2.789v-0.005c-1.453,-0.041 -2.64,-0.325 -3.562,-0.851c-1,-0.57 -1.797,-1.402 -2.391,-2.496c-0.797,1.109 -1.925,1.945 -3.386,2.508c-1.461,0.563 -3.176,0.844 -5.145,0.844h-3.492v-0.004c-2.687,-0.058 -4.746,-0.791 -6.176,-2.199z";
    const item = { ...vector("N", { ...IDENTITY_MATRIX }, normal(3, "outside")), geometryPaths: [glyph], vectorPaths: [{ d: glyph, fill: "#f00" }] };
    const geo = resolveSketchGeometryBounds(item);
    const visual = resolveSketchVisualBounds(item, { zoom: 1 })!;
    // Left side is a vertical edge with a square top corner: reach is exactly r.
    expect(visual.x).toBeCloseTo(geo.x - 3, 9);
    expect(visual.y).toBeCloseTo(geo.y - 3, 9);
  });

  it("curves: a smooth contour reaches exactly r beyond the curve (no miterLimit padding)", () => {
    const circle = "M50 0C77.614 0 100 22.386 100 50C100 77.614 77.614 100 50 100C22.386 100 0 77.614 0 50C0 22.386 22.386 0 50 0Z";
    const item = { ...vector("C", { ...IDENTITY_MATRIX }, normal(8, "outside")), geometryPaths: [circle], vectorPaths: [{ d: circle, fill: "#f00" }] };
    const visual = resolveSketchVisualBounds(item, { zoom: 1 })!;
    const geo = resolveSketchGeometryBounds(item);
    near(visual, { x: geo.x - 8, y: geo.y - 8, width: geo.width + 16, height: geo.height + 16 }, 5e-3);
  });

  it("hairline stays one CSS pixel at every zoom; the glyph item envelope contains its geometry", () => {
    const hair = { ...normal(0.288, "outside"), mode: "hairline" as const };
    for (const zoom of [0.5, 1, 2, 8]) {
      const v = vector("V", { ...IDENTITY_MATRIX, a: 3, d: 0.25 }, hair);
      const geo = resolveSketchGeometryBounds(v);
      const vis = resolveSketchVisualBounds(v, { zoom })!;
      // Local flattening (<= 2° per chord, anisotropy 12 here): join error
      // below (1 / cos(12°) - 1) CSS px.
      expect(Math.abs(vis.x - (geo.x - 1 / zoom))).toBeLessThanOrEqual(0.0223 / zoom);
      expect(vis.width).toBeLessThanOrEqual(geo.width + 2 / zoom * Math.SQRT2 * 4 + 1e-9);
      expect(vis.width).toBeGreaterThanOrEqual(geo.width + 2 / zoom - 1e-9);
    }
  });
});

describe("Stage 3: appearance on converted objects", () => {
  const d0 = doc([vector()]);
  it("fill recolours every glyph path; canvas and export use the new colour", () => {
    const d = apply(d0, "set-item-appearance", { ids: ["V"], target: "fill", value: "#0000ff" });
    expect(get(d).vectorPaths.map((p) => p.fill)).toEqual(["#0000ff", "#0000ff"]);
    const html = renderToStaticMarkup(<SketchVectorGraphic item={get(d)} />);
    expect(html).toContain('fill="#0000ff"');
    expect(html).not.toContain("#00aa00");
    const box = toDesignNextBoxes(d).boxes[0];
    expect(box.svgMarkupOriginal).toContain('fill="#0000ff"');
    expect(box.svgMarkupOriginal).not.toContain("#00aa00");
  });

  it("stroke colour / width / join / Inside / Outside / Hairline reach canvas and export", () => {
    let d = apply(d0, "set-item-appearance", { ids: ["V"], target: "stroke-color", value: "#abcdef" });
    d = apply(d, "set-item-appearance", { ids: ["V"], target: "stroke-width", value: 9 });
    d = apply(d, "set-item-appearance", { ids: ["V"], target: "stroke-join", value: "round" });
    expect(get(d).stroke).toMatchObject({ color: "#abcdef", width: 9, join: "round", position: "outside", mode: "normal" });
    let box = toDesignNextBoxes(d).boxes[0];
    expect(box).toMatchObject({ stroke: "#abcdef", strokeWidth: 9, strokeLineJoin: "round", strokePosition: "outside", strokeOverride: true });
    expect(renderToStaticMarkup(<SketchVectorGraphic item={get(d)} />)).toContain('stroke-width="18"');
    d = apply(d, "set-item-appearance", { ids: ["V"], target: "stroke-position", value: "inside" });
    box = toDesignNextBoxes(d).boxes[0];
    expect(box.strokePosition).toBe("inside");
    expect(renderToStaticMarkup(<SketchVectorGraphic item={get(d)} />)).toContain("clipPath");
    d = apply(d, "set-item-appearance", { ids: ["V"], target: "stroke-mode", value: "hairline" });
    expect(get(d).stroke!.mode).toBe("hairline");
    expect(renderToStaticMarkup(<SketchVectorGraphic item={get(d)} zoom={3} />)).toContain("non-scaling-stroke");
  });

  it("reset appearance restores the default fill / outline on every glyph", () => {
    const d = apply(d0, "reset-appearance", {});
    const v = get(d);
    expect(v.vectorPaths.every((p) => p.fill === v.fill)).toBe(true);
    expect(v.stroke).toMatchObject({ mode: "hairline", position: "outside" });
  });
});

describe("Stage 3: document operations, clipboard and history", () => {
  it("copy / paste / duplicate make independent deep copies; delete / reorder / visibility; undo / redo", () => {
    const session = createSketchSession(doc([rect("R0", 0), vector(), rect("R1", 600)]));
    const store = () => session.documentStore.getState();
    session.editorStore.getState().selectItems(["V"], "replace");

    expect(duplicateSketchSelection(session)).toBe(true);
    let items = store().getDocument().items;
    expect(items).toHaveLength(4);
    const dup = items[2] as EditableVectorItem;
    expect(dup.id).not.toBe("V");
    expect(dup.vectorPaths).toEqual(get(store().getDocument()).vectorPaths);
    expect(dup.vectorPaths).not.toBe(get(store().getDocument()).vectorPaths);
    expect(dup.transform.e - get(store().getDocument()).transform.e).toBeCloseTo(20);

    session.editorStore.getState().selectItems(["V"], "replace");
    expect(copySketchSelection(session)).toBe(true);
    expect(pasteSketchClipboard(session, { x: 700, y: 500 })).toBe(true);
    items = store().getDocument().items;
    expect(items).toHaveLength(5);
    const pasted = items[4] as EditableVectorItem;
    expect(pasted.type).toBe("svg");
    expect(pasted.vectorPaths).toEqual(get(store().getDocument()).vectorPaths);
    expect(pasted.geometryPaths).toEqual([O, L]);

    // Editing the paste never touches the original.
    store().applyChange(registry.buildChange("set-item-appearance", { document: store().getDocument(), selectedIds: [pasted.id] }, { ids: [pasted.id], target: "fill", value: "#999999" })!);
    expect(get(store().getDocument()).vectorPaths[0].fill).toBe("#ff0000");

    // Layer order / visibility / delete, each one history step.
    const order = store().getDocument().items.map((i) => i.id);
    const top = [...order.filter((id) => id !== "V"), "V"];
    store().applyChange(registry.buildChange("reorder-items", { document: store().getDocument(), selectedIds: ["V"] }, { ids: top })!);
    expect(store().getDocument().items.at(-1)!.id).toBe("V");
    store().applyChange(registry.buildChange("set-item-visibility", { document: store().getDocument(), selectedIds: ["V"] }, { id: "V", visible: false })!);
    expect(hitTestItem(get(store().getDocument()), { x: 250, y: 200 })).toBe(false);
    store().applyChange(registry.buildChange("delete-selection", { document: store().getDocument(), selectedIds: ["V"] }, {})!);
    expect(store().getDocument().items.some((i) => i.id === "V")).toBe(false);

    store().undo(); // delete
    store().undo(); // visibility
    expect(get(store().getDocument()).visible).toBe(true);
    store().undo(); // reorder
    expect(store().getDocument().items.map((i) => i.id)).toEqual(order);
    store().redo();
    store().redo();
    store().redo();
    expect(store().getDocument().items.some((i) => i.id === "V")).toBe(false);
  });
});

describe("Stage 3: selection & hit testing", () => {
  it("hit area is the object's geometry box (DesignNext svg box), topmost wins, hidden misses", () => {
    const v = vector("V", { a: 2, b: 0, c: 0, d: 2, e: 100, f: 100 });
    const d = doc([rect("R0", 90), v]);
    expect(hitTestDocument(d, { x: 100 + 2 * 50, y: 100 + 2 * 50 })!.id).toBe("V"); // inside the O hole: box hit
    expect(hitTestDocument(d, { x: 100 + 2 * 195, y: 100 })).toBeNull();
    expect(hitTestItem({ ...v, visible: false }, { x: 200, y: 200 })).toBe(false);
  });
});
