import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import { createResizeSelectionOperation } from "@/modules/dashboard/sketch/operations/resize-selection/definition";

import { getShapeProperties, setShapePropertyOperation } from "./definition";

const rectangle = rectangleDefinition.create({
  id: "rect-1",
  center: { x: 300, y: 200 },
});

const document: SketchDocument = {
  id: "manual-properties-test",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name: "Manual Properties",
  page: { width: 800, height: 600 },
  displayUnit: "mm",
  customFonts: [],
  items: [rectangle],
};

function change(
  source: SketchDocument,
  property: "width" | "height" | "rotation",
  value: number,
) {
  const result = setShapePropertyOperation.buildChange(
    {
      document: source,
      selectedIds: ["rect-1"],
    },
    { property, value },
  );

  if (!result) throw new Error("Expected change");

  return applyDocumentChange(source, result);
}

describe("Manual Shape Properties", () => {
  it("changes width", () => {
    const result = change(document, "width", 200);

    expect(getShapeProperties(result.items[0])?.width).toBeCloseTo(200);
  });

  it("changes height", () => {
    const result = change(document, "height", 80);

    expect(getShapeProperties(result.items[0])?.height).toBeCloseTo(80);
  });

  it("sets an absolute rotation angle", () => {
    const result = change(document, "rotation", 45);

    expect(getShapeProperties(result.items[0])?.rotation).toBeCloseTo(45);
  });

  it("does not introduce shear when resizing a rotated shape", () => {
    const rotated = change(document, "rotation", 35);
    const resized = change(rotated, "width", 150);

    const item = resized.items[0];
    const { a, b, c, d } = item.transform;

    expect(a * c + b * d).toBeCloseTo(0, 9);

    expect(getShapeProperties(item)?.rotation).toBeCloseTo(35);
  });

  it("keeps the center fixed", () => {
    const result = change(document, "width", 200);

    const item = result.items[0];

    if (item.type !== "rectangle") {
      throw new Error("Expected rectangle");
    }

    const centerX =
      (item.transform.a * item.size.width) / 2 +
      (item.transform.c * item.size.height) / 2 +
      item.transform.e;

    const centerY =
      (item.transform.b * item.size.width) / 2 +
      (item.transform.d * item.size.height) / 2 +
      item.transform.f;

    expect(centerX).toBeCloseTo(300);
    expect(centerY).toBeCloseTo(200);
  });

  it("rejects negative dimensions", () => {
    expect(
      setShapePropertyOperation.buildChange(
        { document, selectedIds: ["rect-1"] },
        { property: "width", value: -10 },
      ),
    ).toBeNull();
  });

  it("does not mutate the original item", () => {
    const original = structuredClone(document.items[0]);

    change(document, "rotation", 45);

    expect(document.items[0]).toEqual(original);
  });
  it("keeps semantic rotation after repeated non-uniform resize", () => {
    const resize = createResizeSelectionOperation(resolveSketchGeometryBounds);

    let current = change(document, "rotation", 35);

    for (let i = 0; i < 4; i++) {
      const bounds = getSelectionGeometryBounds(
        current,
        ["rect-1"],
        resolveSketchGeometryBounds,
      )!;

      const resized = resize.buildChange(
        { document: current, selectedIds: ["rect-1"] },
        {
          targetWidth: bounds.width * 1.2,
          targetHeight: bounds.height,
          anchor: "center",
        },
      );

      if (!resized) throw new Error("Expected resize");

      current = applyDocumentChange(current, resized);

      expect(getShapeProperties(current.items[0])?.rotation).toBeCloseTo(35);
    }

    const rotated = change(current, "rotation", 50);

    expect(getShapeProperties(rotated.items[0])?.rotation).toBeCloseTo(50);
  });
});
