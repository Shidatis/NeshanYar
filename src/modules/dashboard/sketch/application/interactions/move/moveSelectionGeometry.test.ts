import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import {
  calculateMoveDelta,
  previewMoveSelection,
} from "./moveSelectionGeometry";

function createDocument(): SketchDocument {
  return {
    id: "move-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Move Test",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "rect-a",
        center: { x: 150, y: 200 },
      }),
      rectangleDefinition.create({
        id: "rect-b",
        center: { x: 400, y: 300 },
      }),
      rectangleDefinition.create({
        id: "rect-c",
        center: { x: 650, y: 400 },
      }),
    ],
  };
}

describe("Move Selection Geometry", () => {
  it("calculates independent X and Y movement", () => {
    expect(calculateMoveDelta({ x: 100, y: 100 }, { x: 180, y: 130 })).toEqual({
      dx: 80,
      dy: 30,
    });
  });

  it("supports negative movement", () => {
    expect(calculateMoveDelta({ x: 200, y: 200 }, { x: 120, y: 150 })).toEqual({
      dx: -80,
      dy: -50,
    });
  });

  it("returns null without movement", () => {
    expect(
      calculateMoveDelta({ x: 100, y: 100 }, { x: 100, y: 100 }),
    ).toBeNull();
  });

  it("rejects invalid coordinates", () => {
    expect(
      calculateMoveDelta({ x: NaN, y: 100 }, { x: 200, y: 200 }),
    ).toBeNull();
  });

  it("moves only the selected item", () => {
    const document = createDocument();

    const preview = previewMoveSelection(document, ["rect-a"], {
      dx: 50,
      dy: 30,
    });

    expect(preview.items[0].transform.e).toBe(
      document.items[0].transform.e + 50,
    );

    expect(preview.items[0].transform.f).toBe(
      document.items[0].transform.f + 30,
    );

    expect(preview.items[1]).toBe(document.items[1]);
  });

  it("moves multiple items by the same delta", () => {
    const document = createDocument();

    const preview = previewMoveSelection(document, ["rect-a", "rect-b"], {
      dx: 40,
      dy: -20,
    });

    for (const index of [0, 1]) {
      expect(
        preview.items[index].transform.e - document.items[index].transform.e,
      ).toBe(40);

      expect(
        preview.items[index].transform.f - document.items[index].transform.f,
      ).toBe(-20);
    }

    expect(preview.items[2]).toBe(document.items[2]);
  });

  it("does not mutate the original document", () => {
    const document = createDocument();
    const original = structuredClone(document);

    previewMoveSelection(document, ["rect-a"], { dx: 60, dy: 40 });

    expect(document).toEqual(original);
  });

  it("returns the original document for no-op movement", () => {
    const document = createDocument();

    expect(previewMoveSelection(document, ["rect-a"], null)).toBe(document);

    expect(previewMoveSelection(document, [], { dx: 50, dy: 30 })).toBe(
      document,
    );
  });
});
