import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
  type ItemOf,
} from "@/modules/dashboard/sketch/domain/documents";

import { rotateSelectionOperation } from "@/modules/dashboard/sketch/operations/rotate-selection/definition";

import { createSelectionRotationState } from "./selectionRotationState";
import { editorDeltaToSvgDelta, svgAngleToEditorAngle } from "./rotationAngle";

const selectedIds = ["A", "B"];

function rectangle(id: string, angle: number, x: number): ItemOf<"rectangle"> {
  const radians = (angle * Math.PI) / 180;

  return {
    id,
    type: "rectangle",
    visible: true,
    transform: {
      a: Math.cos(radians),
      // Editor convention: positive = CCW => SVG angle = -angle.
      b: -Math.sin(radians),
      c: Math.sin(radians),
      d: Math.cos(radians),
      e: x,
      f: 100,
    },
    size: { width: 100, height: 50 },
    fill: null,
    stroke: null,
  };
}

function createDocument(angleA = 40, angleB = 20): SketchDocument {
  return {
    id: "rotation-state-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Test",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangle("A", angleA, 100),
      rectangle("B", angleB, 300),
      rectangle("C", 0, 500),
    ],
  };
}

function rotate(document: SketchDocument, delta: number): SketchDocument {
  const change = rotateSelectionOperation.buildChange(
    { document, selectedIds },
    {
      center: { x: 250, y: 150 },
      angleDegrees: editorDeltaToSvgDelta(delta),
    },
  );

  if (!change) throw new Error("Expected rotation");

  return applyDocumentChange(document, change);
}

function itemAngle(document: SketchDocument, id: string) {
  const item = document.items.find((item) => item.id === id)!;
  const { a, b } = item.transform;

  return svgAngleToEditorAngle((Math.atan2(b, a) * 180) / Math.PI);
}

describe("Selection Rotation State", () => {
  it("starts with the maximum selected shape angle", () => {
    const state = createSelectionRotationState();
    const document = createDocument(40, 20);

    expect(state.getAngle(document, selectedIds)).toBeCloseTo(40);

    expect(state.getAngle(document, ["B", "A"])).toBeCloseTo(40);
  });

  it("does not use the first selected shape angle", () => {
    const state = createSelectionRotationState();
    const document = createDocument(20, 40);

    expect(state.getAngle(document, ["A", "B"])).toBeCloseTo(40);
  });

  it("follows the Corel-tested 40,20 to 80,60 to 10,350 sequence", () => {
    const state = createSelectionRotationState();

    const initial = createDocument(40, 20);

    expect(state.getAngle(initial, selectedIds)).toBeCloseTo(40);

    // Selection 40 -> 80: delta +40.
    const first = rotate(initial, 40);

    expect(state.recordRotation(initial, first, selectedIds, 40)).toBe(true);

    expect(state.getAngle(first, selectedIds)).toBeCloseTo(80);

    expect(itemAngle(first, "A")).toBeCloseTo(80);
    expect(itemAngle(first, "B")).toBeCloseTo(60);

    // Selection 80 -> 10: delta -70.
    const second = rotate(first, -70);

    expect(state.recordRotation(first, second, selectedIds, -70)).toBe(true);

    expect(state.getAngle(second, selectedIds)).toBeCloseTo(10);

    expect(itemAngle(second, "A")).toBeCloseTo(10);
    expect(itemAngle(second, "B")).toBeCloseTo(350);
  });

  it("preserves the angle for non-rotation changes", () => {
    const state = createSelectionRotationState();

    const initial = createDocument();
    const rotated = rotate(initial, 40);

    state.recordRotation(initial, rotated, selectedIds, 40);

    const changed = applyDocumentChange(rotated, {
      document: { name: "Updated" },
    });

    state.preserve(rotated, changed, selectedIds);

    expect(state.getAngle(changed, selectedIds)).toBeCloseTo(80);
  });

  it("restores the previous angle on undo and redo snapshots", () => {
    const state = createSelectionRotationState();

    const initial = createDocument();
    const rotated = rotate(initial, 40);

    state.recordRotation(initial, rotated, selectedIds, 40);

    expect(state.getAngle(initial, selectedIds)).toBeCloseTo(40);

    expect(state.getAngle(rotated, selectedIds)).toBeCloseTo(80);

    // Returning to the same document snapshots.
    state.preserve(rotated, initial, selectedIds);

    expect(state.getAngle(initial, selectedIds)).toBeCloseTo(40);

    expect(state.getAngle(rotated, selectedIds)).toBeCloseTo(80);
  });

  it("recalculates the baseline when selection changes", () => {
    const state = createSelectionRotationState();

    const initial = createDocument(40, 20);
    const rotated = rotate(initial, 40);

    state.recordRotation(initial, rotated, selectedIds, 40);

    expect(state.getAngle(rotated, selectedIds)).toBeCloseTo(80);

    expect(state.getAngle(rotated, ["A"])).toBeNull();

    expect(state.getAngle(rotated, selectedIds)).toBeCloseTo(80);
  });

  it("normalizes angles and rejects invalid deltas", () => {
    const state = createSelectionRotationState();
    const initial = createDocument(40, 20);

    expect(state.recordRotation(initial, initial, selectedIds, NaN)).toBe(
      false,
    );

    expect(state.getAngle(initial, selectedIds)).toBeCloseTo(40);

    const rotated = rotate(initial, 390);

    state.recordRotation(initial, rotated, selectedIds, 390);

    expect(state.getAngle(rotated, selectedIds)).toBeCloseTo(70);
  });
});
