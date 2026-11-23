import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  applyDocumentChange,
  type SketchDocument,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  transformedRectangleBounds,
  transformedEllipseBounds,
  getSelectionGeometryBounds,
  translationMatrix,
  type GeometryBoundsResolver,
} from "@/modules/dashboard/sketch/domain/transform";

import {
  createDocumentHistory,
  commitDocumentChange,
  undoDocument,
} from "@/modules/dashboard/sketch/application/history";

import { createOperationRegistry } from "@/modules/dashboard/sketch/registry";

import {
  createResizeSelectionOperation,
  getAnchorForDraggedCorner,
  getResizeAnchorPoint,
  type ResizeAnchor,
} from "@/modules/dashboard/sketch/operations/resize-selection/definition";

// ============================================
// Test fixtures
// ============================================

function rectangle(id: string, x: number, y: number): SketchItem {
  return {
    id,
    type: "rectangle",
    visible: true,
    transform: translationMatrix(x, y),
    size: {
      width: 100,
      height: 50,
    },
    fill: "#0C9E9E",
    stroke: null,
  };
}

function createDocument(): SketchDocument {
  return {
    id: "test-doc",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Resize Test",

    page: {
      width: 800,
      height: 600,
    },

    displayUnit: "mm",
    customFonts: [],

    items: [
      rectangle("A", 0, 0),
      rectangle("B", 150, 100),
      rectangle("C", 400, 300),
    ],
  };
}

// ============================================
// Geometry resolver
// ============================================

const resolveBounds: GeometryBoundsResolver = (item) => {
  if (item.type === "rectangle") {
    return transformedRectangleBounds(item.size, item.transform);
  }

  if (item.type === "ellipse") {
    return transformedEllipseBounds(item.size, item.transform);
  }

  throw new Error(`Unsupported geometry: ${item.type}`);
};

// ============================================
// Registry
// ============================================

const registry = createOperationRegistry([
  createResizeSelectionOperation(resolveBounds),
]);

function buildResize(
  document: SketchDocument,
  selectedIds: string[],
  targetWidth: number,
  targetHeight: number,
  anchor: ResizeAnchor = "center",
) {
  return registry.buildChange(
    "resize-selection",
    {
      document,
      selectedIds,
    },
    {
      targetWidth,
      targetHeight,
      anchor,
    },
  );
}

function getBounds(document: SketchDocument, ids: string[]) {
  return getSelectionGeometryBounds(document, ids, resolveBounds);
}

// ============================================
// Resize Selection Tests
// ============================================

describe("Resize Selection Operation", () => {
  it("registers the resize operation", () => {
    expect(registry.has("resize-selection")).toBe(true);
  });

  it("scales all selected objects proportionally", () => {
    const document = createDocument();

    // A+B bounds: 250 x 150
    // sx = 2, sy = 0.5
    // top-left stays fixed.
    const change = buildResize(document, ["A", "B"], 500, 75, "top-left");

    expect(change).not.toBeNull();

    const next = applyDocumentChange(document, change!);

    const a = next.items[0];
    const b = next.items[1];

    expect(a.transform.e).toBeCloseTo(0);
    expect(a.transform.f).toBeCloseTo(0);

    expect(b.transform.e).toBeCloseTo(300);
    expect(b.transform.f).toBeCloseTo(50);

    const bounds = getBounds(next, ["A", "B"]);

    expect(bounds?.width).toBeCloseTo(500);
    expect(bounds?.height).toBeCloseTo(75);
  });

  it("preserves unselected objects", () => {
    const document = createDocument();

    const change = buildResize(document, ["A", "B"], 500, 75);

    const next = applyDocumentChange(document, change!);

    expect(next.items[2]).toBe(document.items[2]);
  });

  it("uses center anchor correctly", () => {
    const document = createDocument();

    const change = buildResize(document, ["A", "B"], 500, 75, "center");

    const next = applyDocumentChange(document, change!);

    const bounds = getBounds(next, ["A", "B"]);

    expect(bounds).not.toBeNull();

    expect(bounds!.width).toBeCloseTo(500);
    expect(bounds!.height).toBeCloseTo(75);

    // Original selection center: (125, 75)
    expect(bounds!.x + bounds!.width / 2).toBeCloseTo(125);

    expect(bounds!.y + bounds!.height / 2).toBeCloseTo(75);
  });

  it("defaults to center anchor", () => {
    const document = createDocument();

    const change = registry.buildChange(
      "resize-selection",
      {
        document,
        selectedIds: ["A", "B"],
      },
      {
        targetWidth: 500,
        targetHeight: 75,
      },
    );

    const next = applyDocumentChange(document, change!);

    const bounds = getBounds(next, ["A", "B"]);

    expect(bounds?.x).toBeCloseTo(-125);
    expect(bounds?.y).toBeCloseTo(37.5);
  });

  it("returns null for unchanged dimensions", () => {
    expect(buildResize(createDocument(), ["A", "B"], 250, 150)).toBeNull();
  });

  it("returns null for empty selection", () => {
    expect(buildResize(createDocument(), [], 500, 75)).toBeNull();
  });

  it("rejects invalid target dimensions", () => {
    expect(buildResize(createDocument(), ["A"], 0, 100)).toBeNull();

    expect(buildResize(createDocument(), ["A"], Number.NaN, 100)).toBeNull();
  });

  it("rejects invalid anchors", () => {
    const result = registry.buildChange(
      "resize-selection",
      {
        document: createDocument(),
        selectedIds: ["A"],
      },
      {
        targetWidth: 200,
        targetHeight: 100,
        anchor: "invalid-anchor",
      },
    );

    expect(result).toBeNull();
  });

  it("rejects missing selected items", () => {
    expect(() =>
      buildResize(createDocument(), ["A", "missing"], 500, 75),
    ).toThrow("Selected item not found");
  });

  it("rejects unsupported geometry", () => {
    const document = createDocument();

    document.items.push({
      id: "star-1",
      type: "star",
      visible: true,
      transform: translationMatrix(0, 0),
      size: {
        width: 100,
        height: 100,
      },
      points: 5,
      innerRatio: 0.5,
      fill: "#0C9E9E",
      stroke: null,
    });

    expect(() => buildResize(document, ["A", "star-1"], 500, 75)).toThrow(
      "Unsupported geometry",
    );
  });

  it("does not mutate the source document", () => {
    const document = createDocument();
    const before = structuredClone(document);

    buildResize(document, ["A", "B"], 500, 75);

    expect(document).toEqual(before);
  });

  it("records resize as one undo step", () => {
    const document = createDocument();

    const change = buildResize(document, ["A", "B"], 500, 75);

    const history = createDocumentHistory(document);

    const updated = commitDocumentChange(history, change!);

    expect(updated.past).toHaveLength(1);

    const restored = undoDocument(updated);

    expect(restored.present).toBe(document);

    expect(restored.present.items[0].transform.e).toBe(0);

    expect(restored.present.items[1].transform.e).toBe(150);
  });

  it("preserves layer order", () => {
    const document = createDocument();

    const next = applyDocumentChange(
      document,
      buildResize(document, ["A", "B"], 500, 75)!,
    );

    expect(next.items.map((item) => item.id)).toEqual(["A", "B", "C"]);
  });

  // ==========================================
  // Nine-anchor resize tests
  // ==========================================

  it.each([
    ["top-left", 0, 0],
    ["top-center", -125, 0],
    ["top-right", -250, 0],

    ["middle-left", 0, 37.5],
    ["center", -125, 37.5],
    ["middle-right", -250, 37.5],

    ["bottom-left", 0, 75],
    ["bottom-center", -125, 75],
    ["bottom-right", -250, 75],
  ] as const)(
    "resizes selection using %s anchor",
    (anchor, expectedX, expectedY) => {
      const document = createDocument();

      const change = buildResize(document, ["A", "B"], 500, 75, anchor);

      expect(change).not.toBeNull();

      const next = applyDocumentChange(document, change!);

      const bounds = getBounds(next, ["A", "B"]);

      expect(bounds).not.toBeNull();

      expect(bounds!.x).toBeCloseTo(expectedX);
      expect(bounds!.y).toBeCloseTo(expectedY);

      expect(bounds!.width).toBeCloseTo(500);
      expect(bounds!.height).toBeCloseTo(75);
    },
  );
});

// ============================================
// Anchor Helper Tests
// ============================================

describe("Resize Anchor Helpers", () => {
  const bounds = {
    x: 100,
    y: 200,
    width: 400,
    height: 300,
  };

  it.each([
    ["top-left", 100, 200],
    ["top-center", 300, 200],
    ["top-right", 500, 200],

    ["middle-left", 100, 350],
    ["center", 300, 350],
    ["middle-right", 500, 350],

    ["bottom-left", 100, 500],
    ["bottom-center", 300, 500],
    ["bottom-right", 500, 500],
  ] as const)("calculates %s anchor point", (anchor, x, y) => {
    expect(getResizeAnchorPoint(bounds, anchor)).toEqual({ x, y });
  });

  it.each([
    ["top-left", "bottom-right"],
    ["top-right", "bottom-left"],
    ["bottom-left", "top-right"],
    ["bottom-right", "top-left"],
  ] as const)("maps dragged %s to fixed %s", (handle, expected) => {
    expect(getAnchorForDraggedCorner(handle)).toBe(expected);
  });

  it("supports resize from center", () => {
    expect(getAnchorForDraggedCorner("bottom-right", true)).toBe("center");
  });

  it("rejects invalid handles", () => {
    expect(() => getAnchorForDraggedCorner("invalid" as never)).toThrow(
      "Invalid resize handle",
    );

    expect(() => getAnchorForDraggedCorner("invalid" as never, true)).toThrow(
      "Invalid resize handle",
    );
  });

  it("rejects invalid anchor points", () => {
    expect(() => getResizeAnchorPoint(bounds, "invalid" as never)).toThrow(
      "Invalid resize anchor",
    );
  });
});
