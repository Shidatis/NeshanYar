import { describe, expect, it } from "vitest";

import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

import { createMarqueePointerController } from "./marqueePointer";
import { getSelectionGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/bounds";
import { resolveSketchGeometryBounds } from "@/modules/dashboard/sketch/domain/transform/sketchBoundsResolver";

function createDocument(): SketchDocument {
  return {
    id: "marquee-pointer-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Marquee Pointer Test",
    page: {
      width: 1200,
      height: 800,
    },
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

describe("Marquee Pointer Controller", () => {
  it("starts on empty canvas", () => {
    const controller = createMarqueePointerController();

    expect(controller.start(createDocument(), { x: 10, y: 10 }, 1)).toBe(true);

    expect(controller.isActive()).toBe(true);
  });

  it("does not start over an existing shape", () => {
    const controller = createMarqueePointerController();

    expect(controller.start(createDocument(), { x: 150, y: 200 }, 1)).toBe(
      false,
    );
  });

  it("ignores another pointer", () => {
    const controller = createMarqueePointerController();

    controller.start(createDocument(), { x: 10, y: 10 }, 1);

    expect(controller.move(2, { x: 600, y: 400 })).toBeNull();

    expect(controller.finish(2, { x: 600, y: 400 })).toBeNull();

    expect(controller.isActive()).toBe(true);
  });

  it("ignores movements smaller than threshold", () => {
    const controller = createMarqueePointerController();

    controller.start(createDocument(), { x: 10, y: 10 }, 1);

    expect(controller.move(1, { x: 12, y: 12 })).toBeNull();

    expect(controller.finish(1, { x: 12, y: 12 })).toBeNull();
  });

  it("supports dragging in reverse direction", () => {
    const controller = createMarqueePointerController();

    controller.start(createDocument(), { x: 600, y: 400 }, 1);

    expect(controller.move(1, { x: 10, y: 10 })).toEqual({
      x: 10,
      y: 10,
      width: 590,
      height: 390,
    });
  });

  it("selects enclosed shapes on finish", () => {
    const controller = createMarqueePointerController();

    controller.start(createDocument(), { x: 10, y: 10 }, 1);

    expect(controller.finish(1, { x: 600, y: 400 })).toEqual({
      ids: ["rect-a", "rect-b"],
      mode: "replace",
    });
  });

  it("uses additive selection with Shift", () => {
    const controller = createMarqueePointerController();

    controller.start(createDocument(), { x: 10, y: 10 }, 1, true);

    expect(controller.finish(1, { x: 600, y: 400 })).toEqual({
      ids: ["rect-a", "rect-b"],
      mode: "add",
    });
  });

  it("cancels without a selection result", () => {
    const controller = createMarqueePointerController();

    controller.start(createDocument(), { x: 10, y: 10 }, 1);

    expect(controller.cancel(1)).toBe(true);

    expect(controller.finish(1, { x: 600, y: 400 })).toBeNull();

    expect(controller.isActive()).toBe(false);
  });

  it("finishes only once", () => {
    const controller = createMarqueePointerController();

    controller.start(createDocument(), { x: 10, y: 10 }, 1);

    const first = controller.finish(1, { x: 600, y: 400 });

    const second = controller.finish(1, { x: 600, y: 400 });

    expect(first).not.toBeNull();
    expect(second).toBeNull();
    expect(controller.isActive()).toBe(false);
  });

  it("supports Alt crossing selection", () => {
    const document = createDocument();
    const controller = createMarqueePointerController();

    const b = getSelectionGeometryBounds(
      document,
      ["rect-b"],
      resolveSketchGeometryBounds,
    );

    expect(b).not.toBeNull();

    controller.start(document, { x: 10, y: 10 }, 1, false, true);

    expect(
      controller.finish(1, {
        x: b!.x + b!.width / 2,
        y: b!.y + b!.height + 10,
      }),
    ).toEqual({
      ids: ["rect-a", "rect-b"],
      mode: "replace",
    });
  });

  it("supports Shift + Alt additive crossing", () => {
    const document = createDocument();
    const controller = createMarqueePointerController();

    const b = getSelectionGeometryBounds(
      document,
      ["rect-b"],
      resolveSketchGeometryBounds,
    );

    expect(b).not.toBeNull();

    controller.start(document, { x: 10, y: 10 }, 1, true, true);

    expect(
      controller.finish(1, {
        x: b!.x + b!.width / 2,
        y: b!.y + b!.height + 10,
      }),
    ).toEqual({
      ids: ["rect-a", "rect-b"],
      mode: "add",
    });
  });

  it("keeps containment as the default mode", () => {
    const document = createDocument();
    const controller = createMarqueePointerController();

    const b = getSelectionGeometryBounds(
      document,
      ["rect-b"],
      resolveSketchGeometryBounds,
    );

    expect(b).not.toBeNull();

    controller.start(document, { x: 10, y: 10 }, 1);

    expect(
      controller.finish(1, {
        x: b!.x + b!.width / 2,
        y: b!.y + b!.height + 10,
      }),
    ).toEqual({
      ids: ["rect-a"],
      mode: "replace",
    });
  });
});
