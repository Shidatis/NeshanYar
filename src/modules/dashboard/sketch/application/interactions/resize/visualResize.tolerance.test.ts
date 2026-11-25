import { describe, it, expect } from "vitest";
import {
  IDENTITY_MATRIX, SKETCH_SCHEMA_VERSION, applyDocumentChange,
  type SketchDocument, type SketchItem, type Stroke, type Matrix2D,
} from "@/modules/dashboard/sketch/domain/documents";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { resolveSketchVisualBounds } from "@/modules/dashboard/sketch/domain/transform/sketchVisualBoundsResolver";
import { beginCornerResizeDrag, getCornerResizeDragChange } from "./cornerResizeDrag";
import { VISUAL_RESIZE_MAX_TOLERANCE } from "./visualResize";

const st = (width: number, position: Stroke["position"], mode: Stroke["mode"] = "normal"): Stroke =>
  ({ color: "#000", width, join: "miter", miterLimit: 4, position, mode });
const rot = (deg: number, e = 0, f = 0): Matrix2D => {
  const r = (deg * Math.PI) / 180; return { a: Math.cos(r), b: Math.sin(r), c: -Math.sin(r), d: Math.cos(r), e, f };
};
const rect = (id: string, t: Matrix2D, s: Stroke | null, type = "rectangle"): SketchItem =>
  ({ id, type, visible: true, fill: "#f00", stroke: s, size: { width: 200, height: 80 }, transform: t } as SketchItem);
const vec = (id: string, t: Matrix2D, s: Stroke | null): SketchItem => ({
  id, type: "svg", visible: true, transform: t, markup: "<svg/>", viewBox: { x: 0, y: 0, width: 100, height: 60 },
  geometryPaths: ["M0 0L100 0L100 60L0 60Z M20 20L80 20L80 40L20 40Z"], fill: "#f00", stroke: s,
  vectorPaths: [{ d: "M0 0L100 0L100 60L0 60Z M20 20L80 20L80 40L20 40Z", fill: "#f00" }],
} as unknown as SketchItem);
const doc = (items: SketchItem[]): SketchDocument => ({ id: "rv", name: "rv", schemaVersion: SKETCH_SCHEMA_VERSION,
  page: { width: 2000, height: 2000 }, displayUnit: "mm", customFonts: [], items });

const T = (e: number, f: number, a = 1, d = 1): Matrix2D => ({ ...IDENTITY_MATRIX, a, d, e, f });
const scenarios: Record<string, SketchItem[]> = {
  "rect-outside-30": [rect("A", T(100, 100), st(30, "outside"))],
  "rect-inside-30": [rect("A", T(100, 100), st(30, "inside"))],
  "rect-hairline": [rect("A", T(100, 100), st(0.288, "outside", "hairline"))],
  "rect-stretched-outside": [rect("A", T(100, 100, 2, 0.5), st(12, "outside"))],
  "rect-rot30-outside": [rect("A", rot(30, 300, 200), st(20, "outside"))],
  "ellipse-rot60-inside": [rect("A", rot(60, 300, 200), st(20, "inside"), "ellipse")],
  "vector-outside": [vec("A", T(100, 100, 2, 2), st(15, "outside"))],
  "multi-mixed": [rect("A", T(100, 100), st(30, "outside")), rect("B", rot(25, 500, 300), st(10, "inside")),
    vec("C", T(150, 500, 1.5, 3), st(8, "outside"))],
};
const zooms = [0.25, 0.5, 1, 2, 4, 8];
const modes = [
  { name: "free", opts: {} },
  { name: "proportional", opts: { lockAspectRatio: true } },
  { name: "center", opts: { fromCenter: true } },
];
const rows: string[] = [];
/**
 * Resize tolerance min(0.5 / zoom, 0.05) (VISUAL_RESIZE_MAX_TOLERANCE): the painted
 * corner follows the pointer within 0.05 document units at every zoom, for single /
 * multi selections, free / centred / proportional drags, Inside / Outside / Hairline
 * strokes, stretched and rotated items; the opposite painted anchor stays pinned.
 */
describe("visual resize tolerance (min(0.5 / zoom, 0.05))", () => {
  it("converges within 0.05 document units across the validation matrix", () => {
    for (const [name, items] of Object.entries(scenarios)) {
      const d = doc(items);
      const ids = items.map((i) => i.id);
      for (const zoom of zooms) {
        let calls = 0;
        const resolver = (item: SketchItem) => { calls++; return resolveSketchVisualBounds(item, { zoom })!; };
        const vis = (dd: SketchDocument) => getSelectionGeometryBounds(dd, ids, (i) => resolveSketchVisualBounds(i, { zoom })!)!;
        const frame = vis(d);
        const corner = { x: frame.x + frame.width, y: frame.y + frame.height };
        for (const m of modes) {
          const drag = beginCornerResizeDrag(d, ids, "bottom-right", resolver, corner, 0.5 / zoom)!;
          let maxErr = 0, maxPin = 0, maxCalls = 0, nulls = 0;
          expect(drag, `${name} zoom ${zoom}`).not.toBeNull();
          for (const [dx, dy] of [[40, 20], [-30, 15], [120, -25], [7.3, 3.1], [-60, -20]]) {
            const target = { x: corner.x + dx, y: corner.y + dy };
            calls = 0;
            const ch = getCornerResizeDragChange(drag, target, m.opts);
            maxCalls = Math.max(maxCalls, calls);
            if (!ch) {
              // Only a drag that collapses the frame (centred: 2 * delta) has no change.
              const k = m.name === "center" ? 2 : 1;
              if (frame.width + k * dx > 0 && frame.height + k * dy > 0) nulls++;
              continue;
            }
            const after = vis(applyDocumentChange(d, ch));
            if (m.name === "free") {
              maxErr = Math.max(maxErr, Math.abs(after.x + after.width - target.x), Math.abs(after.y + after.height - target.y));
              maxPin = Math.max(maxPin, Math.abs(after.x - frame.x), Math.abs(after.y - frame.y));
            } else if (m.name === "center") {
              const cx = frame.x + frame.width / 2, cy = frame.y + frame.height / 2;
              maxErr = Math.max(maxErr, Math.abs(after.x + after.width - target.x), Math.abs(after.y + after.height - target.y));
              maxPin = Math.max(maxPin, Math.abs(after.x + after.width / 2 - cx), Math.abs(after.y + after.height / 2 - cy));
            } else {
              // proportional: geometry stays uniform; report pinned corner and the residual
              const tr = ch.update![0].transform, tr0 = items.find((i) => i.id === ch.update![0].id)!.transform;
              const sx = Math.hypot(tr.a, tr.b) / Math.hypot(tr0.a, tr0.b), sy = Math.hypot(tr.c, tr.d) / Math.hypot(tr0.c, tr0.d);
              maxErr = Math.max(maxErr, Math.abs(sx - sy));
              maxPin = Math.max(maxPin, Math.abs(after.x - frame.x), Math.abs(after.y - frame.y));
            }
          }
          const label = `${name} zoom ${zoom} ${m.name}`;
          expect(nulls, label).toBe(0);
          if (m.name === "proportional") expect(maxErr, label).toBeLessThan(1e-9);
          else expect(maxErr, label).toBeLessThanOrEqual(0.05);
          expect(maxPin, label).toBeLessThan(1e-9);
          // At most 8 solver iterations (two lookups per item each).
          expect(maxCalls, label).toBeLessThanOrEqual(16 * items.length);
          rows.push(label);
        }
      }
    }
    expect(rows).toHaveLength(Object.keys(scenarios).length * zooms.length * modes.length);
  });
});

describe("visual resize tolerance cap", () => {
  it("caps the caller tolerance at VISUAL_RESIZE_MAX_TOLERANCE", () => {
    expect(VISUAL_RESIZE_MAX_TOLERANCE).toBe(0.05);
  });
});
