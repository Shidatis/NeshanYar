import { describe, expect, it } from "vitest";
import {
  IDENTITY_MATRIX,
  type SketchItem,
  type Stroke,
  type Rect,
} from "../documents";
import { resolveSketchGeometryBounds } from "./sketchBoundsResolver";
import {
  createSketchVisualBoundsResolver,
  resolveSketchVisualBounds,
} from "./sketchVisualBoundsResolver";
import { rotationMatrix, scaleMatrix } from "./matrix";
import { transformedStrokedVertexBounds } from "./visualBounds";

const stroke: Stroke = {
  color: "#000",
  width: 10,
  join: "miter",
  miterLimit: 4,
  position: "outside",
  mode: "normal",
};
const options = { zoom: 1 };
function rectangle(): Extract<SketchItem, { type: "rectangle" }> {
  return {
    id: "r",
    type: "rectangle",
    visible: true,
    fill: "red",
    stroke: { ...stroke },
    size: { width: 100, height: 60 },
    transform: { ...IDENTITY_MATRIX },
  };
}
function textItem(): Extract<SketchItem, { type: "text" }> {
  return {
    id: "t",
    type: "text",
    visible: true,
    fill: "red",
    stroke: { ...stroke, join: "round" },
    text: "Test",
    mode: "artistic",
    fontFamily: "sans-serif",
    fontSize: 20,
    letterSpacing: 0,
    transform: { ...IDENTITY_MATRIX },
  };
}
function close(actual: Rect, expected: Rect) {
  for (const key of ["x", "y", "width", "height"] as const)
    expect(actual[key]).toBeCloseTo(expected[key], 8);
}

describe("independent VisualBounds", () => {
  it("adds outside outline while leaving geometry bounds unchanged", () => {
    const item = rectangle();
    expect(resolveSketchVisualBounds(item, options)).toEqual({
      x: -10,
      y: -10,
      width: 120,
      height: 80,
    });
    expect(resolveSketchGeometryBounds(item)).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 60,
    });
  });
  it("returns geometry without stroke", () => {
    const item = { ...rectangle(), stroke: null };
    expect(resolveSketchVisualBounds(item, options)).toEqual(
      resolveSketchGeometryBounds(item),
    );
  });
  it("ignores a none or zero-width normal stroke", () => {
    for (const change of [{ color: "none" }, { width: 0 }]) {
      const item = { ...rectangle(), stroke: { ...stroke, ...change } };
      expect(resolveSketchVisualBounds(item, options)).toEqual(
        resolveSketchGeometryBounds(item),
      );
    }
  });
  it("separates inside and outside alignment while preserving geometric bounds", () => {
    const item = rectangle();
    expect(
      resolveSketchVisualBounds(
        { ...item, stroke: { ...stroke, position: "inside" } },
        options,
      ),
    ).toEqual({ x: 0, y: 0, width: 100, height: 60 });
    expect(
      resolveSketchVisualBounds(
        { ...item, stroke: { ...stroke, position: "outside" } },
        options,
      ),
    ).toEqual({ x: -10, y: -10, width: 120, height: 80 });
    expect(resolveSketchGeometryBounds(item)).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 60,
    });
  });
  it("rotates miter corners", () => {
    close(
      resolveSketchVisualBounds(
        { ...rectangle(), transform: rotationMatrix(45) },
        options,
      ),
      {
        x: -80 / Math.sqrt(2),
        y: -20 / Math.sqrt(2),
        width: 200 / Math.sqrt(2),
        height: 200 / Math.sqrt(2),
      },
    );
  });
  it("handles reflection and nonuniform scale", () => {
    expect(
      resolveSketchVisualBounds(
        { ...rectangle(), transform: scaleMatrix(-2, 0.5) },
        options,
      ),
    ).toEqual({ x: -220, y: -5, width: 240, height: 40 });
  });
  it("distinguishes round and bevel joins under rotation", () => {
    const item = { ...rectangle(), transform: rotationMatrix(45) };
    const round = resolveSketchVisualBounds(
      { ...item, stroke: { ...stroke, join: "round" } },
      options,
    );
    const bevel = resolveSketchVisualBounds(
      { ...item, stroke: { ...stroke, join: "bevel" } },
      options,
    );
    expect(round.width).toBeCloseTo(160 / Math.sqrt(2) + 20);
    expect(bevel.width).toBeCloseTo(180 / Math.sqrt(2));
  });
  it("falls back to bevel above the miter limit", () => {
    const item = { ...rectangle(), transform: rotationMatrix(45) };
    expect(
      resolveSketchVisualBounds(
        { ...item, stroke: { ...stroke, miterLimit: 1 } },
        options,
      ),
    ).toEqual(
      resolveSketchVisualBounds(
        { ...item, stroke: { ...stroke, join: "bevel" } },
        options,
      ),
    );
  });
  it("uses world-space hairline joins and actual zoom", () => {
    const item = {
      ...rectangle(),
      transform: scaleMatrix(2, 0.5),
      stroke: { ...stroke, mode: "hairline" as const },
    };
    expect(resolveSketchVisualBounds(item, { zoom: 2 })).toEqual({
      x: -0.5,
      y: -0.5,
      width: 201,
      height: 31,
    });
    expect(resolveSketchVisualBounds(item, { zoom: 0.5 })).toEqual({
      x: -2,
      y: -2,
      width: 204,
      height: 34,
    });
  });
  it("computes ellipse stroke extents analytically under shear", () => {
    const item: SketchItem = {
      ...rectangle(),
      type: "ellipse",
      transform: { ...IDENTITY_MATRIX, c: 1 },
    };
    const geometry = resolveSketchGeometryBounds(item);
    close(resolveSketchVisualBounds(item, options), {
      x: geometry.x - 10 * Math.sqrt(2),
      y: -10,
      width: geometry.width + 20 * Math.sqrt(2),
      height: 80,
    });
  });
  it("does not scale ellipse hairlines", () => {
    const item: SketchItem = {
      ...rectangle(),
      type: "ellipse",
      transform: scaleMatrix(3, 2),
      stroke: { ...stroke, mode: "hairline" },
    };
    expect(resolveSketchVisualBounds(item, { zoom: 2 })).toEqual({
      x: -0.5,
      y: -0.5,
      width: 301,
      height: 121,
    });
  });
  it("includes the acute triangle miter and is winding independent", () => {
    const points = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 0, y: 100 },
    ];
    const bounds = transformedStrokedVertexBounds(
      points,
      IDENTITY_MATRIX,
      stroke,
      options,
    );
    close(bounds, {
      x: -10,
      y: -10,
      width: 120 + 10 * Math.sqrt(2),
      height: 120 + 10 * Math.sqrt(2),
    });
    close(
      transformedStrokedVertexBounds(
        [...points].reverse(),
        IDENTITY_MATRIX,
        stroke,
        options,
      ),
      bounds,
    );
  });
  it("resolves actual polygon and concave star vertices", () => {
    const polygon: SketchItem = { ...rectangle(), type: "polygon", sides: 3 };
    const star: SketchItem = {
      ...rectangle(),
      type: "star",
      points: 5,
      innerRatio: 0.4,
    };
    for (const item of [polygon, star]) {
      const geometry = resolveSketchGeometryBounds(item);
      const visual = resolveSketchVisualBounds(item, options);
      expect(visual.x).toBeLessThan(geometry.x);
      expect(visual.y).toBeLessThan(geometry.y);
      expect(visual.width).toBeGreaterThan(geometry.width);
      expect(visual.height).toBeGreaterThan(geometry.height);
    }
  });
  it("preserves text local offsets and the doubled normal stroke", () => {
    const resolve = createSketchVisualBoundsResolver(undefined, () => ({
      x: -2,
      y: -7,
      width: 40,
      height: 30,
    }));
    expect(resolve(textItem(), options)).toEqual({
      x: -12,
      y: -17,
      width: 60,
      height: 50,
    });
  });
  it("does not pad the entire text box by the miter limit", () => {
    const resolve = createSketchVisualBoundsResolver(undefined, () => ({
      x: 0,
      y: 0,
      width: 40,
      height: 30,
    }));
    expect(resolve({ ...textItem(), stroke }, options)).toEqual({
      x: -10,
      y: -10,
      width: 60,
      height: 50,
    });
  });
  it("keeps text hairlines one CSS pixel, without doubling", () => {
    const resolve = createSketchVisualBoundsResolver(undefined, () => ({
      x: 0,
      y: 0,
      width: 40,
      height: 30,
    }));
    const item = textItem();
    item.stroke.mode = "hairline";
    item.transform = scaleMatrix(2, 3);
    expect(resolve(item, { zoom: 2 })).toEqual({
      x: -0.5,
      y: -0.5,
      width: 81,
      height: 91,
    });
  });
  it("keeps paragraph outlines inside the transformed clip frame", () => {
    expect(
      resolveSketchVisualBounds(
        { ...textItem(), mode: "paragraph", frame: { width: 100, height: 60 } },
        options,
      ),
    ).toEqual({ x: 0, y: 0, width: 100, height: 60 });
  });
  it("returns null for empty text", () => {
    expect(
      resolveSketchVisualBounds({ ...textItem(), text: " " }, options),
    ).toBeNull();
  });
  it("rejects invalid zoom, dimensions, stroke and matrix", () => {
    for (const zoom of [0, -1, NaN, Infinity])
      expect(() => resolveSketchVisualBounds(rectangle(), { zoom })).toThrow();
    expect(() =>
      resolveSketchVisualBounds(
        { ...rectangle(), size: { width: 0, height: 60 } },
        options,
      ),
    ).toThrow();
    expect(() =>
      resolveSketchVisualBounds(
        { ...rectangle(), stroke: { ...stroke, width: NaN } },
        options,
      ),
    ).toThrow();
    expect(() =>
      resolveSketchVisualBounds(
        { ...rectangle(), transform: { ...IDENTITY_MATRIX, a: Infinity } },
        options,
      ),
    ).toThrow();
  });
  it("does not mutate items or viewport options", () => {
    const item = rectangle();
    const before = structuredClone(item);
    const viewport = Object.freeze({ zoom: 2 });
    resolveSketchVisualBounds(item, viewport);
    expect(item).toEqual(before);
    expect(viewport).toEqual({ zoom: 2 });
  });
  it("scales normal stroke with the object like DesignNext (C-4-F stretch)", () => {
    const item = {
      ...rectangle(),
      transform: scaleMatrix(2, 0.5),
    };

    // width / hypot(a, b) = 5 local units: x edges 5 * 2, y edges 5 * 0.5.
    expect(resolveSketchVisualBounds(item, options)).toEqual({
      x: -10,
      y: -2.5,
      width: 220,
      height: 35,
    });

    expect(resolveSketchGeometryBounds(item)).toEqual({
      x: 0,
      y: 0,
      width: 200,
      height: 30,
    });
  });

  it("keeps normal stroke bounds independent of viewport zoom", () => {
    const item = rectangle();

    const at100 = resolveSketchVisualBounds(item, { zoom: 1 });
    const at200 = resolveSketchVisualBounds(item, { zoom: 2 });
    const at400 = resolveSketchVisualBounds(item, { zoom: 4 });

    expect(at200).toEqual(at100);
    expect(at400).toEqual(at100);
  });
  it("keeps outside stroke anisotropic under non-uniform scaling (C-4-F stretch)", () => {
    const item = {
      ...rectangle(),
      transform: scaleMatrix(2, 0.5),
    };

    expect(resolveSketchGeometryBounds(item)).toEqual({
      x: 0,
      y: 0,
      width: 200,
      height: 30,
    });

    expect(resolveSketchVisualBounds(item, { zoom: 1 })).toEqual({
      x: -10,
      y: -2.5,
      width: 220,
      height: 35,
    });
  });
  it("keeps normal stroke bounds fixed across zoom levels", () => {
    const item = {
      ...rectangle(),
      transform: scaleMatrix(2, 0.5),
    };

    const at50 = resolveSketchVisualBounds(item, {
      zoom: 0.5,
    });

    const at100 = resolveSketchVisualBounds(item, {
      zoom: 1,
    });

    const at200 = resolveSketchVisualBounds(item, {
      zoom: 2,
    });

    const at400 = resolveSketchVisualBounds(item, {
      zoom: 4,
    });

    expect(at50).toEqual(at100);
    expect(at200).toEqual(at100);
    expect(at400).toEqual(at100);
  });
});
