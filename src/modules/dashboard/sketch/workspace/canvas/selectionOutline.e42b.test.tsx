import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import {
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type Point,
  type Rect,
  type SketchDocument,
  type SketchItem,
  type Stroke,
} from "@/modules/dashboard/sketch/domain/documents";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { transformPoint } from "@/modules/dashboard/sketch/domain/transform/matrix";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import { resolveSketchVisualBounds } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import { parametricVertexProviders } from "@/modules/dashboard/sketch/domain/shapes";
import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon/definition";
import { starDefinition } from "@/modules/dashboard/sketch/items/star/definition";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { getShapeProperties } from "@/modules/dashboard/sketch/operations/set-shape-property/definition";
import { getGroupSelectionProperties } from "@/modules/dashboard/sketch/operations/set-shape-property/groupSelectionProperties";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import {
  beginCornerResizeDrag,
  getCornerResizeDragChange,
} from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizeDrag";
import { computeSelectionPivot } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPivot";
import { getSelectionVisualBounds } from "./selectionVisualBounds";
import SketchCanvas from "./render/SketchCanvas";

/**
 * E-42-B — Selection Bounds & Outline.
 * GeometryBounds (geometry), VisualBounds (geometry + rendered outline) and
 * SelectionBounds (frame / handles = VisualBounds) stay separate:
 * W/H and the pivot are geometric; the frame encloses the rendered outline
 * (outside-aligned stroke, as SketchCanvas draws it).
 */
const registry = createSketchOperationRegistry();

const normal = (width: number, join: Stroke["join"] = "miter"): Stroke => ({
  color: "#000000",
  width,
  join,
  miterLimit: 4,
  mode: "normal",
  position: "outside",
});
const hairline: Stroke = { ...normal(0.288), mode: "hairline" };

function rect(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  stroke: Stroke | null,
): SketchItem {
  return {
    id,
    type: "rectangle",
    visible: true,
    transform: { ...IDENTITY_MATRIX, e: x, f: y },
    size: { width: w, height: h },
    fill: null,
    stroke,
  } as SketchItem;
}
const doc = (items: SketchItem[]): SketchDocument => ({
  id: "e42b",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name: "E-42-B",
  page: { width: 1000, height: 800 },
  displayUnit: "mm",
  customFonts: [],
  items,
});
const geometry = (d: SketchDocument, ids: string[]) =>
  getSelectionGeometryBounds(d, ids, resolveSketchGeometryBounds)!;
function close(actual: Rect | null, expected: Rect, digits = 8) {
  expect(actual).not.toBeNull();
  for (const k of ["x", "y", "width", "height"] as const)
    expect(actual![k]).toBeCloseTo(expected[k], digits);
}
const contains = (outer: Rect, p: Point, eps = 1e-9) =>
  p.x >= outer.x - eps &&
  p.x <= outer.x + outer.width + eps &&
  p.y >= outer.y - eps &&
  p.y <= outer.y + outer.height + eps;
const rotation = (deg: number, e: number, f: number) => {
  const r = (deg * Math.PI) / 180;
  return {
    a: Math.cos(r),
    b: Math.sin(r),
    c: -Math.sin(r),
    d: Math.cos(r),
    e,
    f,
  };
};

describe("E-42-B selection frame vs geometry", () => {
  it("rect without outline: frame = geometry; thick outline: frame = geometry plus full outside width, W/H geometric", () => {
    const bare = doc([rect("A", 100, 100, 200, 80, null)]);
    close(getSelectionVisualBounds(bare, ["A"], 1), geometry(bare, ["A"]));

    const thick = doc([rect("A", 100, 100, 200, 80, normal(30))]);
    close(getSelectionVisualBounds(thick, ["A"], 1), {
      x: 70,
      y: 70,
      width: 260,
      height: 140,
    });
    close(geometry(thick, ["A"]), { x: 100, y: 100, width: 200, height: 80 });
    expect(getShapeProperties(thick.items[0])).toMatchObject({
      width: 200,
      height: 80,
    });
  });

  it("triangle / star with outline: frame encloses every offset stroke edge point, geometry unchanged", () => {
    for (const item of [
      createPolygonItem(
        {
          id: "T",
          center: { x: 300, y: 300 },
          size: { width: 120, height: 160 },
        },
        3,
      ),
      starDefinition.create({
        id: "S",
        center: { x: 600, y: 300 },
        size: { width: 150, height: 140 },
      }),
    ]) {
      const stroked = { ...item, stroke: normal(16) } as SketchItem;
      const d = doc([stroked]);
      const frame = getSelectionVisualBounds(d, [item.id], 1)!;
      const geo = geometry(d, [item.id]);
      const local =
        item.type === "polygon"
          ? parametricVertexProviders.polygon(item)
          : parametricVertexProviders.star(item as never);
      const pts = local.map((p) => transformPoint(stroked.transform, p));
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        const len = Math.hypot(q.x - p.x, q.y - p.y);
        const n = { x: (-(q.y - p.y) / len) * 16, y: ((q.x - p.x) / len) * 16 };
        for (const s of [-1, 1]) {
          expect(contains(frame, { x: p.x + s * n.x, y: p.y + s * n.y })).toBe(
            true,
          );
          expect(contains(frame, { x: q.x + s * n.x, y: q.y + s * n.y })).toBe(
            true,
          );
        }
      });
      expect(frame.width).toBeGreaterThan(geo.width);
      expect(frame.height).toBeGreaterThan(geo.height);
      close(geometry(doc([item]), [item.id]), geo);
    }
  });

  it("rotated shape: frame follows the rotated miter outline", () => {
    const item = {
      ...rect("A", 0, 0, 100, 60, normal(20)),
      transform: rotation(30, 400, 300),
    } as SketchItem;
    const d = doc([item]);
    const frame = getSelectionVisualBounds(d, ["A"], 1)!;
    // Exact: the stroked rectangle is the outer rectangle (-20..120 x -20..80) rotated.
    const outer = [
      { x: -20, y: -20 },
      { x: 120, y: -20 },
      { x: 120, y: 80 },
      { x: -20, y: 80 },
    ].map((p) => transformPoint(item.transform, p));
    const xs = outer.map((p) => p.x),
      ys = outer.map((p) => p.y);
    close(frame, {
      x: Math.min(...xs),
      y: Math.min(...ys),
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys),
    });
  });

  it("multi-selection with different outline widths: frame = union of visual bounds, group W/H geometric", () => {
    const d = doc([
      rect("A", 0, 0, 100, 100, normal(40)),
      rect("B", 300, 50, 100, 100, normal(4)),
      rect("C", 600, 0, 50, 50, null),
    ]);
    close(getSelectionVisualBounds(d, ["A", "B"], 1), {
      x: -40,
      y: -40,
      width: 444,
      height: 194,
    });
    expect(getGroupSelectionProperties(d, ["A", "B"])).toMatchObject({
      width: 400,
      height: 150,
    });
  });
});

describe("E-42-B outline width change while selected", () => {
  it("updates the frame only; geometry, W/H and pivot unchanged; Undo / Redo restore the frame", () => {
    const d0 = doc([rect("A", 100, 100, 200, 80, normal(2))]);
    const store = createSketchDocumentStore(d0);
    const change = registry.buildChange(
      "set-item-appearance",
      { document: d0, selectedIds: ["A"] },
      { ids: ["A"], target: "stroke-width", value: 24 },
    )!;
    store.getState().applyChange(change);
    const d1 = store.getState().getDocument();

    close(getSelectionVisualBounds(d1, ["A"], 1), {
      x: 76,
      y: 76,
      width: 248,
      height: 128,
    });
    expect(d1.items[0].transform).toEqual(d0.items[0].transform);
    expect((d1.items[0] as { size: unknown }).size).toEqual(
      (d0.items[0] as { size: unknown }).size,
    );
    expect(getShapeProperties(d1.items[0])).toEqual(
      getShapeProperties(d0.items[0]),
    );
    expect(computeSelectionPivot(d1, ["A"])).toEqual(
      computeSelectionPivot(d0, ["A"]),
    );

    store.getState().undo();
    close(getSelectionVisualBounds(store.getState().getDocument(), ["A"], 1), {
      x: 98,
      y: 98,
      width: 204,
      height: 84,
    });
    store.getState().redo();
    close(getSelectionVisualBounds(store.getState().getDocument(), ["A"], 1), {
      x: 76,
      y: 76,
      width: 248,
      height: 128,
    });
  });

  it("multi pivot ignores outline widths (GeometryBounds center)", () => {
    const thin = doc([
      rect("A", 0, 0, 100, 100, normal(1)),
      rect("B", 300, 50, 100, 100, null),
    ]);
    const thick = doc([
      rect("A", 0, 0, 100, 100, normal(60)),
      rect("B", 300, 50, 100, 100, normal(2)),
    ]);
    expect(computeSelectionPivot(thick, ["A", "B"])).toEqual(
      computeSelectionPivot(thin, ["A", "B"]),
    );
    expect(computeSelectionPivot(thick, ["A", "B"])).toEqual({ x: 200, y: 75 });
  });

  it("canvas frame re-renders with the new width (handles on the new envelope)", () => {
    const render = (w: number) =>
      renderToStaticMarkup(
        <SketchCanvas
          document={doc([rect("A", 0, 0, 100, 60, normal(w))])}
          selectedIds={["A"]}
          selectionBounds={{ x: 0, y: 0, width: 100, height: 60 }}
          activeToolId="select"
        />,
      );
    expect(render(10)).toContain(
      'data-selection-bounds="true" x="-10" y="-10" width="120" height="80"',
    );
    expect(render(30)).toContain(
      'data-selection-bounds="true" x="-30" y="-30" width="160" height="120"',
    );
  });
});

describe("E-42-B resize after an outline change", () => {
  const resolver = (zoom: number) => (item: SketchItem) =>
    resolveSketchVisualBounds(item, { zoom })!;

  it.each([0.5, 1, 2, 4])(
    "zoom %s: no jump at drag start; the painted corner follows the pointer",
    (zoom) => {
      const d0 = doc([rect("A", 100, 100, 200, 80, normal(2))]);
      const d = applyDocumentChange(
        d0,
        registry.buildChange(
          "set-item-appearance",
          { document: d0, selectedIds: ["A"] },
          { ids: ["A"], target: "stroke-width", value: 30 },
        )!,
      );
      const frame = getSelectionVisualBounds(d, ["A"], zoom)!;
      const corner = { x: frame.x + frame.width, y: frame.y + frame.height };
      // Grab slightly off the handle center (as a real pointer does).
      const grab = { x: corner.x - 2 / zoom, y: corner.y + 1 / zoom };
      const drag = beginCornerResizeDrag(
        d,
        ["A"],
        "bottom-right",
        resolver(zoom),
        grab,
        0.5 / zoom,
      )!;
      close(drag.initialBounds, frame);

      // Stationary: no change → handles do not move.
      const still = getCornerResizeDragChange(drag, grab);
      const stillDoc = still ? applyDocumentChange(d, still) : d;
      close(getSelectionVisualBounds(stillDoc, ["A"], zoom), frame, 6);

      // Move by (+40, +20): the painted corner moves by the same delta.
      const moved = applyDocumentChange(
        d,
        getCornerResizeDragChange(drag, { x: grab.x + 40, y: grab.y + 20 })!,
      );
      const after = getSelectionVisualBounds(moved, ["A"], zoom)!;
      expect(after.x).toBeCloseTo(frame.x, 6);
      expect(after.y).toBeCloseTo(frame.y, 6);
      expect(after.x + after.width).toBeCloseTo(corner.x + 40, 1);
      expect(after.y + after.height).toBeCloseTo(corner.y + 20, 1);
      // Geometry stays inside the frame by the rendered outside width.
      const geo = geometry(moved, ["A"]);
      expect(geo.width).toBeLessThan(after.width);
    },
  );

  it.each([0.5, 1, 2, 4])(
    "zoom %s: hairline frame = geometry ± 1 CSS px; normal outline zoom-independent",
    (zoom) => {
      const h = doc([rect("A", 0, 0, 100, 60, hairline)]);
      close(getSelectionVisualBounds(h, ["A"], zoom), {
        x: -1 / zoom,
        y: -1 / zoom,
        width: 100 + 2 / zoom,
        height: 60 + 2 / zoom,
      });
      const n = doc([rect("A", 0, 0, 100, 60, normal(12))]);
      close(getSelectionVisualBounds(n, ["A"], zoom), {
        x: -12,
        y: -12,
        width: 124,
        height: 84,
      });
    },
  );
});
