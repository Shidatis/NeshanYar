import { describe, expect, it } from "vitest";
import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";
import { getGroupSelectionProperties } from "./groupSelectionProperties";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import { rotateTransformAroundPoint } from "@/modules/dashboard/sketch/application/interactions/rotation/rotateSelectionGeomtry";
const registry = createSketchOperationRegistry();
const selectedIds = ["a", "b"];

function createDocument(): SketchDocument {
  return {
    id: "group-properties-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Group Properties",
    page: { width: 1000, height: 800 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rectangleDefinition.create({
        id: "a",
        center: { x: 200, y: 200 },
      }),
      rectangleDefinition.create({
        id: "b",
        center: { x: 400, y: 200 },
      }),
      rectangleDefinition.create({
        id: "c",
        center: { x: 700, y: 200 },
      }),
    ],
  };
}

function commit(
  document: SketchDocument,
  property: "width" | "height" | "rotation",
  value: number,
) {
  const change = registry.buildChange(
    "set-shape-property",
    { document, selectedIds },
    { property, value },
  );

  if (!change) throw new Error("Expected group change");

  return {
    change,
    document: applyDocumentChange(document, change),
  };
}

function getCenter(document: SketchDocument, id: string) {
  const item = document.items.find((item) => item.id === id);
  if (!item || item.type !== "rectangle") {
    throw new Error("Expected rectangle");
  }

  const t = item.transform;

  return {
    x: (t.a * item.size.width) / 2 + (t.c * item.size.height) / 2 + t.e,
    y: (t.b * item.size.width) / 2 + (t.d * item.size.height) / 2 + t.f,
  };
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

describe("Group Shape Properties", () => {
  it("reads shared bounding box dimensions", () => {
    const props = getGroupSelectionProperties(createDocument(), selectedIds);

    expect(props?.width).toBeCloseTo(300);
    expect(props?.height).toBeCloseTo(50);
    expect(props?.rotation).toBeCloseTo(0);
  });

  it("changes group width independently for axis-aligned items", () => {
    const result = commit(createDocument(), "width", 450);

    const props = getGroupSelectionProperties(result.document, selectedIds);

    expect(props?.width).toBeCloseTo(450);
    expect(props?.height).toBeCloseTo(50);
  });

  it("changes group height independently for axis-aligned items", () => {
    const result = commit(createDocument(), "height", 100);

    const props = getGroupSelectionProperties(result.document, selectedIds);

    expect(props?.width).toBeCloseTo(300);
    expect(props?.height).toBeCloseTo(100);
  });

  it("rotates the group around a common pivot", () => {
    const initial = createDocument();

    const beforeDistance = distance(
      getCenter(initial, "a"),
      getCenter(initial, "b"),
    );

    const result = commit(initial, "rotation", 90);

    const afterDistance = distance(
      getCenter(result.document, "a"),
      getCenter(result.document, "b"),
    );

    expect(afterDistance).toBeCloseTo(beforeDistance, 9);

    expect(
      getGroupSelectionProperties(result.document, selectedIds)?.rotation,
    ).toBeCloseTo(90);
  });

  it("changes rotated selection width independently", () => {
    const initial = createDocument();

    const rotated = commit(initial, "rotation", 35).document;

    const before = getGroupSelectionProperties(rotated, selectedIds)!;

    const targetWidth = before.width / 2;

    const result = commit(rotated, "width", targetWidth);

    const after = getGroupSelectionProperties(result.document, selectedIds)!;

    expect(after.width).toBeCloseTo(targetWidth, 8);

    expect(after.height).toBeCloseTo(before.height, 8);

    expect(result.document.items[2]).toEqual(initial.items[2]);
  });

  it("updates all selected items in one atomic change", () => {
    const initial = createDocument();
    const before = structuredClone(initial);

    const result = commit(initial, "rotation", 30);

    expect(result.change.update).toHaveLength(2);
    expect(result.change.update?.map((item) => item.id)).toEqual(["a", "b"]);

    expect(result.document.items[2]).toEqual(initial.items[2]);
    expect(initial).toEqual(before);
  });

  it("rejects hidden items in group selection", () => {
    const initial = createDocument();

    const hidden: SketchDocument = {
      ...initial,
      items: initial.items.map((item) =>
        item.id === "b" ? { ...item, visible: false } : item,
      ),
    };

    expect(
      registry.buildChange(
        "set-shape-property",
        { document: hidden, selectedIds },
        { property: "rotation", value: 45 },
      ),
    ).toBeNull();
  });

  it("does not create a change for the current angle", () => {
    expect(
      registry.buildChange(
        "set-shape-property",
        {
          document: createDocument(),
          selectedIds,
        },
        { property: "rotation", value: 0 },
      ),
    ).toBeNull();
  });

  it("matches the Canvas selection bounds", () => {
    const document = createDocument();

    const rotated = commit(document, "rotation", 35).document;

    const actualBounds = getSelectionGeometryBounds(
      rotated,
      selectedIds,
      resolveSketchGeometryBounds,
    )!;

    const props = getGroupSelectionProperties(rotated, selectedIds)!;

    expect(props.width).toBeCloseTo(actualBounds.width, 9);

    expect(props.height).toBeCloseTo(actualBounds.height, 9);
  });

  it("resizes mixed-angle selection independently", () => {
    const initial = createDocument();
    const first = initial.items[0];

    const mixed: SketchDocument = {
      ...initial,
      items: [
        {
          ...first,
          transform: rotateTransformAroundPoint(
            first.transform,
            { x: 200, y: 200 },
            35,
          ),
        },
        ...initial.items.slice(1),
      ],
    };

    const before = getGroupSelectionProperties(mixed, selectedIds)!;

    const newWidth = before.width * 0.5;

    const result = commit(mixed, "width", newWidth);

    const after = getGroupSelectionProperties(result.document, selectedIds)!;

    expect(after.width).toBeCloseTo(newWidth, 8);
    expect(after.height).toBeCloseTo(before.height, 8);

    expect(result.document.items[2]).toEqual(mixed.items[2]);
  });

  it("measures width and height independently of selection order", () => {
    const initial = createDocument();
    const first = initial.items[0];

    const mixed: SketchDocument = {
      ...initial,
      items: [
        {
          ...first,
          transform: rotateTransformAroundPoint(
            first.transform,
            { x: 200, y: 200 },
            35,
          ),
        },
        ...initial.items.slice(1),
      ],
    };

    const ab = getGroupSelectionProperties(mixed, ["a", "b"])!;

    const ba = getGroupSelectionProperties(mixed, ["b", "a"])!;

    expect(ab.width).toBeCloseTo(ba.width, 9);
    expect(ab.height).toBeCloseTo(ba.height, 9);
  });
});
