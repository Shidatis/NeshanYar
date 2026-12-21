import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  IDENTITY_MATRIX,
  SKETCH_SCHEMA_VERSION,
  type Rect,
  type SketchDocument,
  type SketchItem,
  type Stroke,
} from "@/modules/dashboard/sketch/domain/documents";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";
import {
  beginCornerResizeDrag,
  getCornerResizeDragChange,
  getCornerResizeDragPreview,
} from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizeDrag";
import {
  beginRotationDrag,
  getRotationDragChange,
  getRotationDragPreview,
} from "@/modules/dashboard/sketch/application/interactions/rotation/rotationDrag";
import { computeSelectionPivot } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPivot";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import SelectionBoundsOverlay from "./overlays/SelectionBoundsOverlay";
import { getSelectionVisualBounds } from "./selectionVisualBounds";
import SketchCanvas from "./render/SketchCanvas";

const outline: Stroke = {
  color: "#000000",
  width: 10,
  join: "miter",
  miterLimit: 4,
  mode: "normal",
  position: "outside",
};

function rectangle(
  id = "A",
  x = 0,
): Extract<SketchItem, { type: "rectangle" }> {
  return {
    id,
    type: "rectangle",
    visible: true,
    transform: { ...IDENTITY_MATRIX, e: x },
    size: { width: 100, height: 60 },
    fill: "#ff0000",
    stroke: { ...outline },
  };
}

function documentWith(items: SketchItem[] = [rectangle()]): SketchDocument {
  return {
    id: "visual-selection",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Visual selection",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items,
  };
}

function closeBounds(actual: Rect | null, expected: Rect) {
  expect(actual).not.toBeNull();
  for (const key of ["x", "y", "width", "height"] as const) {
    expect(actual![key]).toBeCloseTo(expected[key], 8);
  }
}

describe("selection visual envelope", () => {
  it("encloses stroke without changing the geometry used by interactions", () => {
    const document = documentWith();
    const before = structuredClone(document);
    expect(getSelectionVisualBounds(document, ["A"], 1)).toEqual({
      x: -10,
      y: -10,
      width: 120,
      height: 80,
    });
    expect(
      getSelectionGeometryBounds(document, ["A"], resolveSketchGeometryBounds),
    ).toEqual({
      x: 0,
      y: 0,
      width: 100,
      height: 60,
    });
    expect(document).toEqual(before);
  });

  it("unions different selected strokes and excludes unselected objects", () => {
    const first = rectangle();
    first.stroke.width = 20;
    const second = { ...rectangle("B", 200), stroke: null };
    const document = documentWith([
      first,
      second,
      rectangle("unselected", -500),
    ]);
    expect(getSelectionVisualBounds(document, ["A", "B"], 1)).toEqual({
      x: -20,
      y: -20,
      width: 320,
      height: 100,
    });
  });

  it("recomputes hairline bounds at the current zoom independently of object scale", () => {
    const item = rectangle();
    item.stroke.mode = "hairline";
    item.transform.a = 2;
    item.transform.d = 0.5;
    const document = documentWith([item]);
    expect(getSelectionVisualBounds(document, ["A"], 0.5)).toEqual({
      x: -2,
      y: -2,
      width: 204,
      height: 34,
    });
    expect(getSelectionVisualBounds(document, ["A"], 2)).toEqual({
      x: -0.5,
      y: -0.5,
      width: 201,
      height: 31,
    });
  });

  it("suppresses empty, missing and hidden selections", () => {
    const document = documentWith([
      rectangle(),
      { ...rectangle("hidden"), visible: false },
    ]);
    for (const ids of [[], ["missing"], ["A", "missing"], ["A", "hidden"]]) {
      expect(getSelectionVisualBounds(document, ids, 1)).toBeNull();
    }
  });

  it("suppresses unsupported SVG and empty text selections atomically", () => {
    const document = documentWith([
      rectangle(),
      {
        id: "svg",
        type: "svg",
        visible: true,
        transform: { ...IDENTITY_MATRIX },
        markup: "<svg />",
        viewBox: { x: 0, y: 0, width: 100, height: 60 },
      },
      {
        id: "text",
        type: "text",
        visible: true,
        transform: { ...IDENTITY_MATRIX },
        text: " ",
        mode: "artistic",
        fontFamily: "sans-serif",
        fontSize: 24,
        letterSpacing: 0,
        fill: "#000",
        stroke: null,
      },
    ]);
    expect(getSelectionVisualBounds(document, ["A", "svg"], 1)).toBeNull();
    expect(getSelectionVisualBounds(document, ["A", "text"], 1)).toBeNull();
  });

  it("tracks a resize preview, with no document or history writes", () => {
    const document = documentWith();
    const store = createSketchDocumentStore(document);
    const drag = beginCornerResizeDrag(document, ["A"], "bottom-right")!;
    const preview = getCornerResizeDragPreview(drag, { x: 200, y: 120 });
    expect(getSelectionVisualBounds(preview, ["A"], 1)).toEqual({
      x: -10,
      y: -10,
      width: 220,
      height: 140,
    });
    expect(getCornerResizeDragChange(drag, { x: 100, y: 60 })).toBeNull();
    expect(store.getState().getDocument()).toBe(document);
    expect(store.getState().history.past).toHaveLength(0);
  });

  it("tracks a rotation preview while preserving the original pivot and no-op behavior", () => {
    const document = documentWith();
    const start = { x: 150, y: 30 };
    const drag = beginRotationDrag(document, ["A"], start)!;
    const preview = getRotationDragPreview(drag, { x: 50, y: 130 });
    closeBounds(getSelectionVisualBounds(preview, ["A"], 1), {
      x: 10,
      y: -30,
      width: 80,
      height: 120,
    });
    expect(drag.center).toEqual({ x: 50, y: 30 });
    expect(getRotationDragChange(drag, start)).toBeNull();
    expect(document.items[0].transform).toEqual(IDENTITY_MATRIX);
  });

  it("keeps the selection box axis-aligned at 45 degrees during preview and after commit", () => {
    const shape = { ...rectangle(), stroke: null };
    const document = documentWith([shape]);
    const store = createSketchDocumentStore(document);
    const drag = beginRotationDrag(document, ["A"], { x: 150, y: 30 })!;
    const end = { x: 50 + 100 / Math.sqrt(2), y: 30 + 100 / Math.sqrt(2) };
    const preview = getRotationDragPreview(drag, end);
    const extent = (100 + 60) / Math.sqrt(2);
    const expected = { x: 50 - extent / 2, y: 30 - extent / 2, width: extent, height: extent };
    closeBounds(getSelectionVisualBounds(preview, ["A"], 1), expected);
    const markup = renderToStaticMarkup(<SelectionBoundsOverlay bounds={getSelectionVisualBounds(preview, ["A"], 1)} pivot={drag.center} />);
    expect(markup).not.toContain('transform=');
    expect(markup).toContain('data-selection-bounds="true"');
    store.getState().applyChange(getRotationDragChange(drag, end)!);
    closeBounds(getSelectionVisualBounds(store.getState().getDocument(), ["A"], 1), expected);
    store.getState().undo();
    closeBounds(getSelectionVisualBounds(store.getState().getDocument(), ["A"], 1), { x: 0, y: 0, width: 100, height: 60 });
  });
});

describe("selection outline and interaction geometry", () => {
  // The wider left stroke shifts the visual center away from the geometry center.
  const bounds = { x: -20, y: -20, width: 320, height: 100 };

  it("draws the stroke envelope while keeping resize handles at actual drag coordinates", () => {
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay bounds={bounds} />,
    );
    expect(markup).toContain(
      'data-selection-bounds="true" x="-20" y="-20" width="320" height="100"',
    );
    expect(markup).toContain('data-resize-handle="top-left" x="-24" y="-24"');
    expect(markup).toContain(
      'data-resize-handle="bottom-right" x="296" y="76"',
    );
    expect(markup.match(/data-resize-handle="/g)).toHaveLength(8);
  });

  // T-151: the pivot is the shared GeometryBounds center (outline never
  // moves it) and the overlay draws exactly the pivot rotation uses.
  it("draws the same pivot used by rotation even for asymmetric stroke extents", () => {
    const document = documentWith([
      { ...rectangle(), stroke: { ...outline, width: 20 } },
      { ...rectangle("B", 200), stroke: null },
    ]);
    const pivotDoc = computeSelectionPivot(document, ["A", "B"])!;
    const drag = beginRotationDrag(
      document,
      ["A", "B"],
      { x: 300, y: 0 },
      { pivotDoc },
    )!;
    const markup = renderToStaticMarkup(
      <SelectionBoundsOverlay
        bounds={bounds}
        pivot={drag.center}
        mode="rotate"
      />,
    );
    // Geometry [0,300]x[0,60] → (150, 30); the visual bbox center (140, 30)
    // includes the 20-unit outside outline of A and must not be the pivot.
    expect(drag.center).toEqual({ x: 150, y: 30 });
    expect(markup).toContain('data-rotation-pivot="true" cx="150" cy="30"');
    expect(markup).toContain("translate(300 80) rotate(180)");
    expect(markup).toContain(
      'data-selection-bounds="true" x="-20" y="-20" width="320" height="100"',
    );
  });
});

describe("SketchCanvas visual selection integration", () => {
  const selectionBounds = { x: 0, y: 0, width: 100, height: 60 };

  it("renders the selected item's stroke envelope and handles on that envelope", () => {
    const markup = renderToStaticMarkup(
      <SketchCanvas
        document={documentWith()}
        selectedIds={["A"]}
        selectionBounds={selectionBounds}
        activeToolId="select"
      />,
    );
    expect(markup).toContain(
      'data-selection-bounds="true" x="-10" y="-10" width="120" height="80"',
    );
    expect(markup).toContain(
      'data-resize-handle="bottom-right" x="106" y="66"',
    );
  });

  it.each([
    [0.5, -2, 104, 64],
    [2, -0.5, 101, 61],
  ])("renders hairline extents at zoom %s", (zoom, offset, width, height) => {
    const item = rectangle();
    item.stroke.mode = "hairline";
    const markup = renderToStaticMarkup(
      <SketchCanvas
        document={documentWith([item])}
        selectedIds={["A"]}
        selectionBounds={selectionBounds}
        activeToolId="select"
        viewport={{ zoom, offsetX: 0, offsetY: 0 }}
      />,
    );
    expect(markup).toContain(
      `data-selection-bounds="true" x="${offset}" y="${offset}" width="${width}" height="${height}"`,
    );
  });

  it("keeps selection suppressed during text editing and when another tool is active", () => {
    const editing = renderToStaticMarkup(
      <SketchCanvas
        document={documentWith()}
        selectedIds={["A"]}
        selectionBounds={null}
        activeToolId="select"
      />,
    );
    const drawing = renderToStaticMarkup(
      <SketchCanvas
        document={documentWith()}
        selectedIds={["A"]}
        selectionBounds={selectionBounds}
        activeToolId="rectangle"
      />,
    );
    expect(editing).not.toContain("data-selection-overlay");
    expect(drawing).not.toContain("data-selection-overlay");
  });

  it("renders the resized preview envelope through the canvas", () => {
    const document = documentWith();
    const drag = beginCornerResizeDrag(document, ["A"], "bottom-right")!;
    const preview = getCornerResizeDragPreview(drag, { x: 200, y: 120 });
    const geometry = getSelectionGeometryBounds(
      preview,
      ["A"],
      resolveSketchGeometryBounds,
    );
    const markup = renderToStaticMarkup(
      <SketchCanvas
        document={preview}
        selectedIds={["A"]}
        selectionBounds={geometry}
        activeToolId="select"
      />,
    );
    expect(markup).toContain(
      'data-selection-bounds="true" x="-10" y="-10" width="220" height="140"',
    );
    expect(markup).toContain(
      'data-resize-handle="bottom-right" x="206" y="126"',
    );
  });

  it("keeps original geometry while rendering a separate rotation preview, then removes it on commit or cancel", () => {
    const original = documentWith([{ ...rectangle(), stroke: null }]);
    const drag = beginRotationDrag(original, ["A"], { x: 150, y: 30 })!;
    const end = { x: 50, y: 130 };
    const preview = getRotationDragPreview(drag, end);
    const render = (doc: SketchDocument, base?: SketchDocument) => renderToStaticMarkup(
      <SketchCanvas document={doc} rotationOriginalDocument={base} selectedIds={["A"]} selectionBounds={{ x: 0, y: 0, width: 100, height: 60 }} activeToolId="select" />,
    );
    const html = render(preview, original);
    const parts = html.split('data-rotation-preview="true"');
    expect(parts).toHaveLength(2);
    expect(parts[0]).toContain('transform="matrix(1 0 0 1 0 0)"');
    const t = preview.items[0].transform;
    expect(parts[1]).toContain(`transform="matrix(${t.a} ${t.b} ${t.c} ${t.d} ${t.e} ${t.f})"`);
    const store = createSketchDocumentStore(original);
    store.getState().applyChange(getRotationDragChange(drag, end)!);
    expect(render(store.getState().getDocument())).not.toContain('data-rotation-preview');
    expect(render(original)).not.toContain('data-rotation-preview');
    expect(original.items[0].transform).toEqual(IDENTITY_MATRIX);
  });
});
