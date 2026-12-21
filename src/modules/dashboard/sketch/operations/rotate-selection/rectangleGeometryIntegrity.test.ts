import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

const registry = createSketchOperationRegistry();

function createDocument(): SketchDocument {
  return {
    id: "repeated-rotate-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Repeated Rotation",
    page: { width: 1000, height: 800 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "rect-1",
        center: { x: 300, y: 200 },
      }),
    ],
  };
}

function metrics(document: SketchDocument) {
  const item = document.items[0];

  if (item.type !== "rectangle") {
    throw new Error("Expected rectangle");
  }

  const { a, b, c, d } = item.transform;

  const horizontalLength = Math.hypot(a, b);
  const verticalLength = Math.hypot(c, d);

  const dot = a * c + b * d;
  const determinant = a * d - b * c;

  return {
    horizontalLength,
    verticalLength,
    dot,
    determinant,
    transform: item.transform,
  };
}

function rotateOnce(
  document: SketchDocument,
  angleDegrees: number,
): SketchDocument {
  const bounds = getSelectionGeometryBounds(
    document,
    ["rect-1"],
    resolveSketchGeometryBounds,
  );

  if (!bounds) {
    throw new Error("Missing selection bounds");
  }

  const change = registry.buildChange(
    "rotate-selection",
    {
      document,
      selectedIds: ["rect-1"],
    },
    {
      center: {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      },
      angleDegrees,
    },
  );

  if (!change) {
    throw new Error("Rotation change failed");
  }

  return applyDocumentChange(document, change);
}

describe("Repeated Rotation Integrity", () => {
  it("preserves geometry after 72 rotations", () => {
    const initial = createDocument();

    let current = initial;

    for (let i = 0; i < 72; i++) {
      current = rotateOnce(current, 5);
    }

    const before = metrics(initial);
    const after = metrics(current);

    console.log("BEFORE:", before);
    console.log("AFTER 72 ROTATIONS:", after);

    expect(after.horizontalLength).toBeCloseTo(before.horizontalLength, 8);

    expect(after.verticalLength).toBeCloseTo(before.verticalLength, 8);

    expect(after.dot).toBeCloseTo(before.dot, 8);

    expect(after.determinant).toBeCloseTo(before.determinant, 8);

    for (const key of ["a", "b", "c", "d", "e", "f"] as const) {
      expect(current.items[0].transform[key]).toBeCloseTo(
        initial.items[0].transform[key],
        7,
      );
    }
  });

  it("does not accumulate shear after 500 rotations", () => {
    let current = createDocument();

    for (let i = 0; i < 500; i++) {
      current = rotateOnce(current, 7);
    }

    const result = metrics(current);

    console.log("AFTER 500 ROTATIONS:", result);

    expect(result.horizontalLength).toBeCloseTo(1, 8);
    expect(result.verticalLength).toBeCloseTo(1, 8);

    // Perpendicular local axes must remain perpendicular.
    expect(result.dot).toBeCloseTo(0, 8);

    // Rotation must preserve signed area.
    expect(result.determinant).toBeCloseTo(1, 8);
  });
});
