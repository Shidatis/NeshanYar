import { describe, expect, it, vi } from "vitest";
import { buildVisualResizeChange } from "./visualResize";
import {
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  type Stroke,
} from "../../../domain/documents";
import { resolveSketchVisualBounds } from "../../../domain/transform/sketchVisualBoundsResolver";
import {
  beginCornerResizeDrag,
  getCornerResizeDragChange,
  getCornerResizeDragPreview,
} from "./cornerResizeDrag";
import { getResizeHandlePoints } from "../../../workspace/canvas/overlays/resizeHandleGeometry";

const stroke: Stroke = {
  color: "#000",
  width: 10,
  join: "miter",
  miterLimit: 4,
  position: "outside",
  mode: "normal",
};
function documentWith(mode: Stroke["mode"] = "normal"): SketchDocument {
  return {
    id: "visual-resize",
    name: "test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      {
        id: "A",
        type: "rectangle",
        visible: true,
        fill: "red",
        stroke: { ...stroke, mode },
        size: { width: 100, height: 60 },
        transform: { ...IDENTITY_MATRIX },
      },
    ],
  };
}
const resolve = (item: SketchDocument["items"][number]) =>
  resolveSketchVisualBounds(item, { zoom: 1 });
describe("resize from the painted envelope", () => {
  it("stops fitting below pixel precision instead of repeating impossible raster refinements", () => {
    const document = documentWith();
    const quantized = vi.fn((item: SketchDocument["items"][number]) => ({
      x: 0,
      y: 0,
      width: Math.round(100 * item.transform.a * 2) / 2,
      height: Math.round(60 * item.transform.d * 2) / 2,
    }));
    const change = buildVisualResizeChange(
      document,
      ["A"],
      { x: 0, y: 0, width: 100, height: 60 },
      quantized,
      { targetWidth: 100.2, targetHeight: 60.1, anchor: "top-left" },
      0.5,
    );
    expect(change).not.toBeNull();
    // One bounds lookup for the operation and one for the preview.
    expect(quantized).toHaveBeenCalledTimes(2);
    expect(change.update[0].transform.a).toBeCloseTo(1.002);
    expect(document.items[0].transform).toEqual(IDENTITY_MATRIX);
  });
  it("all eight handles are no-ops on stationary release, including off-center grabs", () => {
    const document = documentWith();
    for (const handle of getResizeHandlePoints(resolve(document.items[0]))) {
      const point = { x: handle.x + 2, y: handle.y - 3 };
      const drag = beginCornerResizeDrag(
        document,
        ["A"],
        handle.id,
        resolve,
        point,
      )!;
      expect(getCornerResizeDragChange(drag, point)).toBeNull();
    }
  });
  it("fits the normal stroke to the pointer and pins the opposite painted corner", () => {
    const document = documentWith();
    const drag = beginCornerResizeDrag(
      document,
      ["A"],
      "bottom-right",
      resolve,
    )!;
    const preview = getCornerResizeDragPreview(drag, { x: 215, y: 135 });
    expect(resolve(preview.items[0])).toEqual({
      x: -5,
      y: -5,
      width: 220,
      height: 140,
    });
    expect(document.items[0].transform).toEqual(IDENTITY_MATRIX);
  });
  it("solves fixed-width hairline size instead of scaling its width", () => {
    const document = documentWith("hairline");
    const drag = beginCornerResizeDrag(
      document,
      ["A"],
      "bottom-right",
      resolve,
    )!;
    const preview = getCornerResizeDragPreview(drag, { x: 200.5, y: 120.5 });
    const bounds = resolve(preview.items[0]);
    expect(bounds.x).toBeCloseTo(-0.5);
    expect(bounds.y).toBeCloseTo(-0.5);
    expect(bounds.width).toBeCloseTo(201);
    expect(bounds.height).toBeCloseTo(121);
  });
  it("keeps the visual center fixed with Shift and proportions with Alt", () => {
    const document = documentWith();
    const drag = beginCornerResizeDrag(document, ["A"], "right", resolve)!;
    const preview = getCornerResizeDragPreview(
      drag,
      { x: 160, y: 30 },
      { fromCenter: true, lockAspectRatio: true },
    );
    expect(resolve(preview.items[0])).toEqual({
      x: -60,
      y: -40,
      width: 220,
      height: 140,
    });
  });
});
