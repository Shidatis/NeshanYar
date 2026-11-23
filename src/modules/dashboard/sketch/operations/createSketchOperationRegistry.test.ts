import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon/definition";
import { starDefinition } from "@/modules/dashboard/sketch/items/star/definition";

import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

import {
  createDocumentHistory,
  commitDocumentChange,
  undoDocument,
  redoDocument,
} from "@/modules/dashboard/sketch/application/history";

describe("Sketch Operation Registry", () => {
  const registry = createSketchOperationRegistry();

  const document: SketchDocument = {
    id: "test-document",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Geometry Integration",
    page: { width: 1000, height: 800 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      createPolygonItem({ id: "triangle", center: { x: 100, y: 100 } }, 3),
      createPolygonItem({ id: "pentagon", center: { x: 300, y: 100 } }, 5),
      starDefinition.create({
        id: "star",
        center: { x: 500, y: 100 },
      }),
    ],
  };

  const selectedIds = ["triangle", "pentagon", "star"];

  it("registers delete and resize operations", () => {
    expect(registry.has("delete-selection")).toBe(true);
    expect(registry.has("resize-selection")).toBe(true);
  });

  it("resizes multiple shapes using real geometry", () => {
    const before = getSelectionGeometryBounds(
      document,
      selectedIds,
      resolveSketchGeometryBounds,
    );

    expect(before).not.toBeNull();

    const change = registry.buildChange(
      "resize-selection",
      { document, selectedIds },
      {
        targetWidth: before!.width * 2,
        targetHeight: before!.height * 0.5,
        anchor: "top-left",
      },
    );

    expect(change).not.toBeNull();

    const next = applyDocumentChange(document, change!);

    const after = getSelectionGeometryBounds(
      next,
      selectedIds,
      resolveSketchGeometryBounds,
    );

    expect(after).not.toBeNull();

    expect(after!.width).toBeCloseTo(before!.width * 2);
    expect(after!.height).toBeCloseTo(before!.height * 0.5);

    expect(after!.x).toBeCloseTo(before!.x);
    expect(after!.y).toBeCloseTo(before!.y);
  });

  it("undoes and redoes multi-shape resize as one step", () => {
    const before = getSelectionGeometryBounds(
      document,
      selectedIds,
      resolveSketchGeometryBounds,
    );

    expect(before).not.toBeNull();

    const history = createDocumentHistory(document);

    const change = registry.buildChange(
      "resize-selection",
      { document, selectedIds },
      {
        targetWidth: before!.width * 1.5,
        targetHeight: before!.height * 2,
        anchor: "center",
      },
    );

    expect(change).not.toBeNull();

    const resized = commitDocumentChange(history, change!);

    // All three shapes must be resized
    // in one history entry.
    expect(resized.past).toHaveLength(1);

    const resizedDocument = resized.present;

    const undone = undoDocument(resized);

    expect(undone.present).toEqual(document);

    const redone = redoDocument(undone);

    expect(redone.present).toEqual(resizedDocument);

    const after = getSelectionGeometryBounds(
      redone.present,
      selectedIds,
      resolveSketchGeometryBounds,
    );

    expect(after!.width).toBeCloseTo(before!.width * 1.5);

    expect(after!.height).toBeCloseTo(before!.height * 2);
  });

  it.each([
    ["top-left", 0, 0],
    ["top-center", 0.5, 0],
    ["top-right", 1, 0],

    ["middle-left", 0, 0.5],
    ["center", 0.5, 0.5],
    ["middle-right", 1, 0.5],

    ["bottom-left", 0, 1],
    ["bottom-center", 0.5, 1],
    ["bottom-right", 1, 1],
  ] as const)(
    "preserves %s anchor during multi-shape resize",
    (anchor, fx, fy) => {
      const before = getSelectionGeometryBounds(
        document,
        selectedIds,
        resolveSketchGeometryBounds,
      );

      expect(before).not.toBeNull();

      const fixedX = before!.x + before!.width * fx;
      const fixedY = before!.y + before!.height * fy;

      const change = registry.buildChange(
        "resize-selection",
        { document, selectedIds },
        {
          targetWidth: before!.width * 1.8,
          targetHeight: before!.height * 0.6,
          anchor,
        },
      );

      expect(change).not.toBeNull();

      const next = applyDocumentChange(document, change!);

      const after = getSelectionGeometryBounds(
        next,
        selectedIds,
        resolveSketchGeometryBounds,
      );

      expect(after).not.toBeNull();

      // Target dimensions
      expect(after!.width).toBeCloseTo(before!.width * 1.8);

      expect(after!.height).toBeCloseTo(before!.height * 0.6);

      // Anchor must remain fixed
      expect(after!.x + after!.width * fx).toBeCloseTo(fixedX);

      expect(after!.y + after!.height * fy).toBeCloseTo(fixedY);
    },
  );
});
