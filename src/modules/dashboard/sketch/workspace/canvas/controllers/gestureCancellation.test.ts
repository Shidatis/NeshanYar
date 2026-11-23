import { describe, expect, it, vi } from "vitest";
import { SKETCH_SCHEMA_VERSION, type SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { rectangleTool } from "@/modules/dashboard/sketch/tools/rectangle";
import { createSketchDocumentStore } from "@/modules/dashboard/sketch/store/Document.store";
import { createMoveSelectionPointerController } from "@/modules/dashboard/sketch/application/interactions/move/moveSelectionPointer";
import { createCornerResizePointerController } from "@/modules/dashboard/sketch/application/interactions/resize/cornerResizePointer";
import { createRotationPointerController } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationPointer";
import { createMarqueePointerController } from "@/modules/dashboard/sketch/application/interactions/marquee/marqueePointer";
import { createShapeDrawPointerController } from "@/modules/dashboard/sketch/application/interactions/draw/shapeDrawPointer";
import { createGestureOwnership, type CanvasGestureKind } from "./gestureOwnership";
import { isTextEditingEscapeTarget, routeOwnedCancel, routeOwnedPointerUp, shouldCancelOwnerOnEscape } from "./gesturePointerRouting";

// Stage 39-B-4: integration logic of the production cancellation route used by
// SketchCanvas (Escape / PointerCancel / LostPointerCapture). No DOM: this is
// NOT browser pointer-capture verification.
const KINDS: CanvasGestureKind[] = ["move", "resize", "rotate", "marquee", "draw"];
const owned = (kind: CanvasGestureKind, id = 1) => {
  const o = createGestureOwnership();
  o.begin(kind, id, () => true);
  return o;
};

describe("Escape → owner only", () => {
  it.each(KINDS)("1-5. Escape during %s cancels only that controller", (kind) => {
    const o = owned(kind);
    const cancel = vi.fn();
    const after = vi.fn();
    expect(routeOwnedCancel(o, {}, cancel, after)).toEqual({ kind, pointerId: 1 });
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(cancel).toHaveBeenCalledWith(kind, 1);
    expect(after).toHaveBeenCalledTimes(1);
    expect(o.getActive()).toBeNull();
  });
});

describe("PointerCancel / LostPointerCapture", () => {
  it("6. pointercancel of the owner pointer cancels it", () => {
    const o = owned("resize", 4);
    const cancel = vi.fn();
    routeOwnedCancel(o, { pointerId: 4 }, cancel, () => {});
    expect(cancel).toHaveBeenCalledWith("resize", 4);
    expect(o.getActive()).toBeNull();
  });

  it("7. pointercancel of an unrelated pointer keeps the gesture", () => {
    const o = owned("move", 1);
    const cancel = vi.fn();
    const after = vi.fn();
    expect(routeOwnedCancel(o, { pointerId: 2 }, cancel, after)).toBeNull();
    expect(cancel).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
  });

  it("8. unexpected lostpointercapture (capture no longer held) cancels the owner", () => {
    const o = owned("rotate", 3);
    const cancel = vi.fn();
    routeOwnedCancel(o, { pointerId: 3, captureStillHeld: false }, cancel, () => {});
    expect(cancel).toHaveBeenCalledWith("rotate", 3);
    expect(o.getActive()).toBeNull();
  });

  it("9. lostpointercapture after pointerup: no second cancel", () => {
    const o = owned("move", 1);
    const cancel = vi.fn();
    const finish = vi.fn();
    routeOwnedPointerUp(o, 1, { pan: vi.fn(), move: finish, resize: vi.fn(), rotate: vi.fn(), marquee: vi.fn(), draw: vi.fn() }, cancel, () => {});
    expect(routeOwnedCancel(o, { pointerId: 1, captureStillHeld: false }, cancel, vi.fn())).toBeNull();
    expect(finish).toHaveBeenCalledTimes(1);
    expect(cancel).not.toHaveBeenCalled();
  });

  it("18a. delayed old lostpointercapture while a NEW same-pointer gesture holds capture is ignored", () => {
    const o = owned("move", 1);
    routeOwnedPointerUp(o, 1, { pan: vi.fn(), move: vi.fn(), resize: vi.fn(), rotate: vi.fn(), marquee: vi.fn(), draw: vi.fn() }, vi.fn(), () => {});
    o.begin("draw", 1, () => true); // new gesture re-captured pointer 1
    const cancel = vi.fn();
    expect(routeOwnedCancel(o, { pointerId: 1, captureStillHeld: true }, cancel, vi.fn())).toBeNull();
    expect(cancel).not.toHaveBeenCalled();
    expect(o.getActive()).toEqual({ kind: "draw", pointerId: 1 });
  });

  it("18b. delayed old lostpointercapture for a different pointer does not touch the new owner", () => {
    const o = owned("marquee", 5);
    const cancel = vi.fn();
    expect(routeOwnedCancel(o, { pointerId: 1, captureStillHeld: false }, cancel, vi.fn())).toBeNull();
    expect(cancel).not.toHaveBeenCalled();
    expect(o.getActive()).toEqual({ kind: "marquee", pointerId: 5 });
  });
});

describe("repeat / idle / errors / next gesture", () => {
  it("10. repeated cancellation has no further side effects", () => {
    const o = owned("draw");
    const cancel = vi.fn();
    const after = vi.fn();
    routeOwnedCancel(o, {}, cancel, after);
    routeOwnedCancel(o, {}, cancel, after);
    routeOwnedCancel(o, { pointerId: 1 }, cancel, after);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(after).toHaveBeenCalledTimes(1);
  });

  it("11. cancellation with no gesture is a silent no-op", () => {
    const cancel = vi.fn();
    const after = vi.fn();
    expect(() => routeOwnedCancel(createGestureOwnership(), {}, cancel, after)).not.toThrow();
    expect(routeOwnedCancel(createGestureOwnership(), { pointerId: 1 }, cancel, after)).toBeNull();
    expect(cancel).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
  });

  it("12. controller cancel throws: ownership unlocked, cleanup ran, ORIGINAL error kept over cleanup error", () => {
    const o = owned("resize");
    const after = vi.fn(() => {
      throw new Error("release failed");
    });
    expect(() =>
      routeOwnedCancel(o, {}, () => {
        throw new Error("cancel failed");
      }, after),
    ).toThrow("cancel failed");
    expect(after).toHaveBeenCalledTimes(1);
    expect(o.getActive()).toBeNull();
    expect(o.begin("move", 2, () => true)).toBe(true);
  });

  it("12b. cleanup error alone is surfaced but ownership is still empty", () => {
    const o = owned("move");
    expect(() => routeOwnedCancel(o, {}, vi.fn(), () => { throw new Error("cleanup"); })).toThrow("cleanup");
    expect(o.getActive()).toBeNull();
  });

  it("13. Escape × editable target matches the pre-B-2 per-kind contract", () => {
    // Only Marquee skipped Escape while typing (Workspace history listener).
    // Draw / resize / rotate / move were cancelled by the Canvas listener with
    // no target filter (Move also had a filtered Workspace path that Canvas
    // overrode — net: Move still cancelled while typing).
    expect(shouldCancelOwnerOnEscape("marquee", true)).toBe(false);
    for (const kind of ["move", "resize", "rotate", "draw"] as const) {
      expect(shouldCancelOwnerOnEscape(kind, true)).toBe(true);
    }
    for (const kind of KINDS) {
      expect(shouldCancelOwnerOnEscape(kind, false)).toBe(true);
    }
    // Marquee + typing: production skips routeOwnedCancel entirely.
    const marqueeOwner = owned("marquee");
    expect(shouldCancelOwnerOnEscape("marquee", true)).toBe(false);
    expect(marqueeOwner.getActive()?.kind).toBe("marquee");
    // Other kinds + typing: cancel proceeds.
    for (const kind of ["move", "resize", "rotate", "draw"] as const) {
      const o = owned(kind);
      const cancel = vi.fn();
      expect(shouldCancelOwnerOnEscape(kind, true)).toBe(true);
      expect(routeOwnedCancel(o, {}, cancel, vi.fn())).not.toBeNull();
      expect(cancel).toHaveBeenCalledWith(kind, 1);
    }
    // isTextEditingEscapeTarget mirrors Workspace's HTMLElement check.
    expect(isTextEditingEscapeTarget(null)).toBe(false);
    expect(routeOwnedCancel(createGestureOwnership(), {}, vi.fn(), vi.fn())).toBeNull();
  });

  it("14. a new gesture starts after cancel", () => {
    const o = owned("rotate");
    routeOwnedCancel(o, {}, vi.fn(), vi.fn());
    expect(o.begin("draw", 1, () => true)).toBe(true);
  });

  it("re-entrant begin inside cancel callback is refused (old cleanup cannot release a new owner)", () => {
    const o = owned("move", 1);
    let inner: boolean | undefined;
    routeOwnedCancel(o, {}, () => {
      inner = o.begin("draw", 1, () => true);
    }, vi.fn());
    expect(inner).toBe(false);
    expect(o.getActive()).toBeNull();
  });
});

// Real controllers + real document store (rollback contract).
function doc(): SketchDocument {
  return {
    id: "cancel-test", schemaVersion: SKETCH_SCHEMA_VERSION, name: "Cancel",
    page: { width: 1200, height: 800 }, displayUnit: "mm", customFonts: [],
    items: [rectangleDefinition.create({ id: "rect-a", center: { x: 150, y: 200 } })],
  };
}

describe("15-17. real controller rollback via the central route", () => {
  function run(kind: CanvasGestureKind) {
    const document = doc();
    const store = createSketchDocumentStore(document);
    const before = store.getState().getDocument();
    const o = createGestureOwnership();
    let preview: unknown = null;
    let finishAfterCancel: unknown = "not-run";
    const c = {
      move: createMoveSelectionPointerController(),
      resize: createCornerResizePointerController(),
      rotate: createRotationPointerController(),
      marquee: createMarqueePointerController(),
      draw: createShapeDrawPointerController(),
    };
    const start = {
      move: () => c.move.start(document, ["rect-a"], { x: 150, y: 200 }, 1),
      resize: () => c.resize.start(document, ["rect-a"], "bottom-right", 1),
      rotate: () => c.rotate.start(document, ["rect-a"], { x: 300, y: 200 }, 1),
      marquee: () => c.marquee.start(document, { x: 10, y: 10 }, 1),
      draw: () => c.draw.start(document, rectangleTool, { x: 500, y: 500 }, 1, "new-rect"),
    }[kind];
    expect(o.begin(kind, 1, () => start() === true)).toBe(true);
    preview = {
      move: () => c.move.preview(1, { x: 220, y: 260 }),
      resize: () => c.resize.preview(1, { x: 400, y: 400 }, { shiftKey: false, altKey: false }),
      rotate: () => c.rotate.preview(1, { x: 150, y: 400 }),
      marquee: () => c.marquee.move(1, { x: 600, y: 400 }),
      draw: () => c.draw.preview(1, { x: 600, y: 600 }),
    }[kind]();
    expect(preview).not.toBeNull();
    // Mirrors the Workspace onXCancel wrapper contract: controller.cancel + clear preview.
    routeOwnedCancel(o, {}, (k, id) => {
      expect(c[k].cancel(id)).toBe(true);
      preview = null;
    }, () => {});
    for (const k of KINDS) expect(c[k].isActive()).toBe(false);
    finishAfterCancel = {
      move: () => c.move.finish(1, { x: 220, y: 260 }),
      resize: () => c.resize.finish(1, { x: 400, y: 400 }, { shiftKey: false, altKey: false }),
      rotate: () => c.rotate.finish(1, { x: 150, y: 400 }),
      marquee: () => c.marquee.finish(1, { x: 600, y: 400 }),
      draw: () => c.draw.finish(1, { x: 600, y: 600 }),
    }[kind]();
    return { store, before, preview, finishAfterCancel, o };
  }

  it.each(KINDS)("%s: preview discarded, nothing committable, document and history unchanged", (kind) => {
    const r = run(kind);
    expect(r.preview).toBeNull();
    expect(r.finishAfterCancel).toBeNull();
    expect(r.store.getState().getDocument()).toBe(r.before);
    expect(r.store.getState().getDocument().items.map((i) => i.id)).toEqual(["rect-a"]);
    expect(r.store.getState().canUndo()).toBe(false);
    expect(r.o.getActive()).toBeNull();
  });
});
