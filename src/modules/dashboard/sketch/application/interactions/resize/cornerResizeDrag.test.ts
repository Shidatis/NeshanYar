import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";

import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

import { createPolygonItem } from "@/modules/dashboard/sketch/items/polygon/definition";
import { starDefinition } from "@/modules/dashboard/sketch/items/star/definition";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";

import {
  beginCornerResizeDrag,
  getCornerResizeDragChange,
  getCornerResizeDragPreview,
} from "./cornerResizeDrag";

describe("Corner Resize Drag", () => {
  function createDocument(): SketchDocument {
    return {
      id: "drag-test",
      schemaVersion: SKETCH_SCHEMA_VERSION,
      name: "Drag Test",
      page: { width: 1000, height: 800 },
      displayUnit: "mm",
      customFonts: [],
      items: [
        createPolygonItem(
          {
            id: "triangle",
            center: { x: 150, y: 150 },
          },
          3,
        ),
        starDefinition.create({
          id: "star",
          center: { x: 350, y: 150 },
        }),
        rectangleDefinition.create({
          id: "unselected",
          center: { x: 700, y: 500 },
        }),
      ],
    };
  }

  const selectedIds = ["triangle", "star"];

  function createDrag(document: SketchDocument) {
    const drag = beginCornerResizeDrag(document, selectedIds, "bottom-right");

    if (!drag) {
      throw new Error("Expected drag session");
    }

    return drag;
  }

  it("captures original document and bounds", () => {
    const document = createDocument();
    const drag = createDrag(document);

    expect(drag.initialDocument).toBe(document);
    expect(drag.selectedIds).toEqual(selectedIds);
    expect(drag.selectedIds).not.toBe(selectedIds);

    const bounds = getSelectionGeometryBounds(
      document,
      selectedIds,
      resolveSketchGeometryBounds,
    );

    expect(drag.initialBounds).toEqual(bounds);
  });

  it("creates a preview without changing history", () => {
    const document = createDocument();
    const store = createSketchDocumentStore(document);
    const drag = createDrag(document);

    const pointer = {
      x: drag.initialBounds.x + drag.initialBounds.width + 100,
      y: drag.initialBounds.y + drag.initialBounds.height + 50,
    };

    const preview = getCornerResizeDragPreview(drag, pointer);

    expect(preview).not.toBe(document);

    expect(store.getState().getDocument()).toBe(document);

    expect(store.getState().history.past).toHaveLength(0);
  });

  it("always calculates from original bounds", () => {
    const document = createDocument();
    const drag = createDrag(document);

    const pointer = {
      x: drag.initialBounds.x + drag.initialBounds.width + 100,
      y: drag.initialBounds.y + drag.initialBounds.height + 50,
    };

    const first = getCornerResizeDragPreview(drag, pointer);

    const second = getCornerResizeDragPreview(drag, pointer);

    expect(first).toEqual(second);
    expect(drag.initialDocument).toBe(document);
  });

  it("commits one history entry on completion", () => {
    const document = createDocument();
    const store = createSketchDocumentStore(document);
    const drag = createDrag(document);

    const pointer = {
      x: drag.initialBounds.x + drag.initialBounds.width + 100,
      y: drag.initialBounds.y + drag.initialBounds.height + 50,
    };

    // Preview does not touch the store.
    getCornerResizeDragPreview(drag, pointer);

    const change = getCornerResizeDragChange(drag, pointer);

    expect(change).not.toBeNull();

    // A single commit at PointerUp.
    store.getState().applyChange(change!);

    expect(store.getState().history.past).toHaveLength(1);

    const resized = store.getState().getDocument();

    store.getState().undo();

    expect(store.getState().getDocument()).toEqual(document);

    store.getState().redo();

    expect(store.getState().getDocument()).toEqual(resized);
  });

  it("does not modify unselected shapes", () => {
    const document = createDocument();
    const drag = createDrag(document);

    const pointer = {
      x: drag.initialBounds.x + drag.initialBounds.width + 100,
      y: drag.initialBounds.y + drag.initialBounds.height + 50,
    };

    const preview = getCornerResizeDragPreview(drag, pointer);

    expect(preview.items[2]).toBe(document.items[2]);
  });

  it("does not start without selection", () => {
    const document = createDocument();

    expect(beginCornerResizeDrag(document, [], "bottom-right")).toBeNull();
  });

  it("does not create a change without movement", () => {
    const document = createDocument();
    const drag = createDrag(document);

    const pointer = {
      x: drag.initialBounds.x + drag.initialBounds.width,
      y: drag.initialBounds.y + drag.initialBounds.height,
    };

    expect(getCornerResizeDragChange(drag, pointer)).toBeNull();

    expect(getCornerResizeDragPreview(drag, pointer)).toBe(document);
  });

  it.each([
    ["left", -40, 0, 40, 0],
    ["right", 40, 0, 40, 0],
    ["top", 0, -30, 0, 30],
    ["bottom", 0, 30, 0, 30],
  ] as const)(
    "resizes correctly using %s side handle",
    (handle, dx, dy, widthDelta, heightDelta) => {
      const document = createDocument();

      const drag = beginCornerResizeDrag(document, selectedIds, handle);

      expect(drag).not.toBeNull();

      const bounds = drag!.initialBounds;

      const handlePoint = {
        left: {
          x: bounds.x,
          y: bounds.y + bounds.height / 2,
        },
        right: {
          x: bounds.x + bounds.width,
          y: bounds.y + bounds.height / 2,
        },
        top: {
          x: bounds.x + bounds.width / 2,
          y: bounds.y,
        },
        bottom: {
          x: bounds.x + bounds.width / 2,
          y: bounds.y + bounds.height,
        },
      }[handle];

      const pointer = {
        x: handlePoint.x + dx,
        y: handlePoint.y + dy,
      };

      const change = getCornerResizeDragChange(drag!, pointer, {
        lockAspectRatio: false,
      });

      expect(change).not.toBeNull();

      const preview = getCornerResizeDragPreview(drag!, pointer, {
        lockAspectRatio: false,
      });

      const previewBounds = getSelectionGeometryBounds(
        preview,
        selectedIds,
        resolveSketchGeometryBounds,
      );

      expect(previewBounds).not.toBeNull();

      expect(previewBounds!.width).toBeCloseTo(bounds.width + widthDelta, 5);

      expect(previewBounds!.height).toBeCloseTo(bounds.height + heightDelta, 5);

      // The original document remains unchanged.
      expect(drag!.initialDocument).toBe(document);
    },
  );
});
