import { describe, expect, it } from "vitest";

import type {
  Point,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { SKETCH_SCHEMA_VERSION } from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import {
  previewRotateSelection,
  rotateTransformAroundPoint,
} from "./rotateSelectionGeomtry";

function createDocument(): SketchDocument {
  return {
    id: "rotation-preview-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Rotation Preview Test",
    page: { width: 1200, height: 800 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "rect-a",
        center: { x: 150, y: 200 },
      }),
      rectangleDefinition.create({
        id: "rect-b",
        center: { x: 450, y: 200 },
      }),
      rectangleDefinition.create({
        id: "rect-c",
        center: { x: 750, y: 200 },
      }),
    ],
  };
}

function rectangleCenter(document: SketchDocument, index: number): Point {
  const item = document.items[index];

  if (!item || item.type !== "rectangle") {
    throw new Error("Expected rectangle");
  }

  const localX = item.size.width / 2;
  const localY = item.size.height / 2;

  const { a, b, c, d, e, f } = item.transform;

  return {
    x: a * localX + c * localY + e,
    y: b * localX + d * localY + f,
  };
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

describe("Rotate Selection Geometry", () => {
  const rotation = {
    center: { x: 300, y: 200 },
    angleDegrees: 90,
  };

  it("rotates an affine transform clockwise", () => {
    const original = {
      a: 1,
      b: 0,
      c: 0,
      d: 1,
      e: 100,
      f: 50,
    };

    const result = rotateTransformAroundPoint(original, { x: 0, y: 0 }, 90);

    expect(result.a).toBeCloseTo(0);
    expect(result.b).toBeCloseTo(1);
    expect(result.c).toBeCloseTo(-1);
    expect(result.d).toBeCloseTo(0);

    expect(result.e).toBeCloseTo(-50);
    expect(result.f).toBeCloseTo(100);
  });

  it("rotates two items around one shared center", () => {
    const document = createDocument();

    const beforeA = rectangleCenter(document, 0);
    const beforeB = rectangleCenter(document, 1);

    const sharedCenter = {
      x: (beforeA.x + beforeB.x) / 2,
      y: (beforeA.y + beforeB.y) / 2,
    };

    const preview = previewRotateSelection(document, ["rect-a", "rect-b"], {
      center: sharedCenter,
      angleDegrees: 90,
    });

    const afterA = rectangleCenter(preview, 0);
    const afterB = rectangleCenter(preview, 1);

    expect((afterA.x + afterB.x) / 2).toBeCloseTo(sharedCenter.x);

    expect((afterA.y + afterB.y) / 2).toBeCloseTo(sharedCenter.y);

    expect(afterA.x).toBeCloseTo(sharedCenter.x - (beforeA.y - sharedCenter.y));

    expect(afterA.y).toBeCloseTo(sharedCenter.y + (beforeA.x - sharedCenter.x));
  });

  it("preserves distances between selected items", () => {
    const document = createDocument();

    const beforeDistance = distance(
      rectangleCenter(document, 0),
      rectangleCenter(document, 1),
    );

    const preview = previewRotateSelection(
      document,
      ["rect-a", "rect-b"],
      rotation,
    );

    const afterDistance = distance(
      rectangleCenter(preview, 0),
      rectangleCenter(preview, 1),
    );

    expect(afterDistance).toBeCloseTo(beforeDistance, 8);
  });

  it("does not modify unselected items", () => {
    const document = createDocument();

    const preview = previewRotateSelection(
      document,
      ["rect-a", "rect-b"],
      rotation,
    );

    expect(preview.items[2]).toBe(document.items[2]);
  });

  it("does not rotate hidden selected items", () => {
    const document = createDocument();

    document.items[1] = {
      ...document.items[1],
      visible: false,
    };

    const preview = previewRotateSelection(
      document,
      ["rect-a", "rect-b"],
      rotation,
    );

    expect(preview.items[0]).not.toBe(document.items[0]);

    expect(preview.items[1]).toBe(document.items[1]);
  });

  it("preserves pre-existing scale and shear", () => {
    const original = {
      a: 1.5,
      b: 0.2,
      c: 0.4,
      d: 0.7,
      e: 100,
      f: 50,
    };

    const result = rotateTransformAroundPoint(original, { x: 0, y: 0 }, 90);

    expect(result.a).toBeCloseTo(-0.2);
    expect(result.b).toBeCloseTo(1.5);
    expect(result.c).toBeCloseTo(-0.7);
    expect(result.d).toBeCloseTo(0.4);

    const determinant = (m: typeof original) => m.a * m.d - m.b * m.c;

    expect(determinant(result)).toBeCloseTo(determinant(original));
  });

  it("returns original document for no-op rotation", () => {
    const document = createDocument();

    expect(previewRotateSelection(document, ["rect-a"], null)).toBe(document);

    expect(
      previewRotateSelection(document, ["rect-a"], {
        center: { x: 300, y: 200 },
        angleDegrees: 0,
      }),
    ).toBe(document);

    expect(previewRotateSelection(document, [], rotation)).toBe(document);
  });

  it("rejects invalid rotation parameters", () => {
    const document = createDocument();

    expect(
      previewRotateSelection(document, ["rect-a"], {
        center: { x: NaN, y: 200 },
        angleDegrees: 45,
      }),
    ).toBe(document);

    expect(
      previewRotateSelection(document, ["rect-a"], {
        center: { x: 300, y: 200 },
        angleDegrees: Infinity,
      }),
    ).toBe(document);
  });

  it("does not mutate the original document", () => {
    const document = createDocument();
    const original = structuredClone(document);

    previewRotateSelection(document, ["rect-a", "rect-b"], rotation);

    expect(document).toEqual(original);
  });

  it("preserves shape properties other than transform and rotation", () => {
    const document = createDocument();

    const preview = previewRotateSelection(document, ["rect-a"], rotation);

    const originalItem = document.items[0];
    const rotatedItem = preview.items[0];

    const {
      transform: originalTransform,
      rotationDegrees: originalRotation,
      ...originalProperties
    } = originalItem;

    const {
      transform: rotatedTransform,
      rotationDegrees: rotatedRotation,
      ...rotatedProperties
    } = rotatedItem;

    // All unrelated shape properties must remain unchanged.
    expect(rotatedProperties).toEqual(originalProperties);

    // The physical geometry must rotate.
    expect(rotatedTransform).not.toEqual(originalTransform);

    // The original item is not mutated.
    expect(originalRotation).toBeUndefined();

    // Internal SVG rotation is +90 clockwise.
    // Editor rotation is positive counterclockwise.
    expect(rotatedRotation).toBeCloseTo(270, 8);
  });
});
