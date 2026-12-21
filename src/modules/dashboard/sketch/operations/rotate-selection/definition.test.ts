import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import { createSketchOperationRegistry } from "@/modules/dashboard/sketch/operations/createSketchOperationRegistry";

function createDocument(): SketchDocument {
  return {
    id: "rotate-operation-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Rotate Operation Test",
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

const registry = createSketchOperationRegistry();

const rotation = {
  center: { x: 300, y: 200 },
  angleDegrees: 90,
};

function getCenter(document: SketchDocument, index: number) {
  const item = document.items[index];

  if (item.type !== "rectangle") {
    throw new Error("Expected rectangle");
  }

  const x = item.size.width / 2;
  const y = item.size.height / 2;
  const t = item.transform;

  return {
    x: t.a * x + t.c * y + t.e,
    y: t.b * x + t.d * y + t.f,
  };
}

describe("Rotate Selection Operation", () => {
  it("is registered", () => {
    expect(registry.has("rotate-selection")).toBe(true);
  });

  it("creates an update for a selected item", () => {
    const document = createDocument();

    const change = registry.buildChange(
      "rotate-selection",
      {
        document,
        selectedIds: ["rect-a"],
      },
      rotation,
    );

    expect(change?.update?.map((item) => item.id)).toEqual(["rect-a"]);
  });

  it("rotates around the requested center", () => {
    const document = createDocument();

    const change = registry.buildChange(
      "rotate-selection",
      {
        document,
        selectedIds: ["rect-a"],
      },
      rotation,
    );

    expect(change).not.toBeNull();

    const preview = applyDocumentChange(document, change!);

    const before = getCenter(document, 0);
    const after = getCenter(preview, 0);

    expect(after.x).toBeCloseTo(
      rotation.center.x - (before.y - rotation.center.y),
    );

    expect(after.y).toBeCloseTo(
      rotation.center.y + (before.x - rotation.center.x),
    );
  });

  it("rotates multiple items as one group", () => {
    const document = createDocument();

    const beforeA = getCenter(document, 0);
    const beforeB = getCenter(document, 1);

    const change = registry.buildChange(
      "rotate-selection",
      {
        document,
        selectedIds: ["rect-a", "rect-b"],
      },
      rotation,
    );

    expect(change?.update).toHaveLength(2);

    const preview = applyDocumentChange(document, change!);

    const afterA = getCenter(preview, 0);
    const afterB = getCenter(preview, 1);

    const distance = (a: typeof beforeA, b: typeof beforeB) =>
      Math.hypot(a.x - b.x, a.y - b.y);

    expect(distance(afterA, afterB)).toBeCloseTo(distance(beforeA, beforeB));
  });

  it("does not update unselected items", () => {
    const document = createDocument();

    const change = registry.buildChange(
      "rotate-selection",
      {
        document,
        selectedIds: ["rect-a", "rect-b"],
      },
      rotation,
    );

    expect(change?.update?.map((item) => item.id)).toEqual([
      "rect-a",
      "rect-b",
    ]);

    const preview = applyDocumentChange(document, change!);

    expect(preview.items[2]).toBe(document.items[2]);
  });

  it("skips hidden items", () => {
    const document = createDocument();

    document.items[1] = {
      ...document.items[1],
      visible: false,
    };

    const change = registry.buildChange(
      "rotate-selection",
      {
        document,
        selectedIds: ["rect-a", "rect-b"],
      },
      rotation,
    );

    expect(change?.update?.map((item) => item.id)).toEqual(["rect-a"]);
  });

  it("rejects zero and full rotations", () => {
    const document = createDocument();
    const context = {
      document,
      selectedIds: ["rect-a"],
    };

    for (const angleDegrees of [0, 360, -360]) {
      expect(
        registry.buildChange("rotate-selection", context, {
          ...rotation,
          angleDegrees,
        }),
      ).toBeNull();
    }
  });

  it("rejects invalid rotation parameters", () => {
    const document = createDocument();
    const context = {
      document,
      selectedIds: ["rect-a"],
    };

    expect(
      registry.buildChange("rotate-selection", context, {
        ...rotation,
        angleDegrees: NaN,
      }),
    ).toBeNull();

    expect(
      registry.buildChange("rotate-selection", context, {
        center: { x: Infinity, y: 200 },
        angleDegrees: 45,
      }),
    ).toBeNull();
  });

  it("rejects empty or missing selection", () => {
    const document = createDocument();

    for (const selectedIds of [[], ["missing"]]) {
      expect(
        registry.buildChange(
          "rotate-selection",
          { document, selectedIds },
          rotation,
        ),
      ).toBeNull();
    }
  });

  it("commits group rotation as one Undo step", () => {
    const original = createDocument();

    const store = createSketchDocumentStore(original);

    const change = registry.buildChange(
      "rotate-selection",
      {
        document: original,
        selectedIds: ["rect-a", "rect-b"],
      },
      rotation,
    );

    expect(change).not.toBeNull();

    store.getState().applyChange(change!);

    expect(store.getState().history.past).toHaveLength(1);

    const rotatedDocument = store.getState().getDocument();

    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(original);

    store.getState().redo();

    expect(store.getState().getDocument()).toEqual(rotatedDocument);
  });

  it("does not mutate the original document", () => {
    const document = createDocument();
    const original = structuredClone(document);

    registry.buildChange(
      "rotate-selection",
      {
        document,
        selectedIds: ["rect-a", "rect-b"],
      },
      rotation,
    );

    expect(document).toEqual(original);
  });
});
