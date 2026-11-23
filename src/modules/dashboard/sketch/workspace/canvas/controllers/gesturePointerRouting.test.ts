import { describe, expect, it, vi } from "vitest";
import { createGestureOwnership, type CanvasGestureKind } from "./gestureOwnership";
import { captureOrRollback } from "./gestureOwnershipBridge";
import { routeCanvasPointerDown } from "./gestureStartRouter";
import {
  getOwnerFor,
  releaseCaptureSafely,
  routeOwnedPointerMove,
  routeOwnedPointerUp,
} from "./gesturePointerRouting";

// Integration logic of the real SketchCanvas routing helpers (no DOM, not browser verification).
const KINDS: CanvasGestureKind[] = ["pan", "move", "resize", "rotate", "marquee", "draw"];
const handlers = () =>
  Object.fromEntries(KINDS.map((k) => [k, vi.fn<() => void>()])) as Record<CanvasGestureKind, ReturnType<typeof vi.fn<() => void>>>;
const owned = (kind: CanvasGestureKind, id = 1) => {
  const o = createGestureOwnership();
  o.begin(kind, id, () => true);
  return o;
};

describe("39-B-3 PointerMove routing", () => {
  it.each(KINDS)("1-5. %s move goes only to the owner controller", (kind) => {
    const h = handlers();
    expect(routeOwnedPointerMove(owned(kind), 1, h)).toBe(kind);
    for (const k of KINDS) expect(h[k]).toHaveBeenCalledTimes(k === kind ? 1 : 0);
  });

  it("idle move calls nothing", () => {
    const h = handlers();
    expect(routeOwnedPointerMove(createGestureOwnership(), 1, h)).toBeNull();
    KINDS.forEach((k) => expect(h[k]).not.toHaveBeenCalled());
  });

  it("8a. unrelated pointer move calls nothing and keeps the owner", () => {
    const o = owned("resize", 1);
    const h = handlers();
    expect(routeOwnedPointerMove(o, 2, h)).toBeNull();
    KINDS.forEach((k) => expect(h[k]).not.toHaveBeenCalled());
    expect(o.getActive()).toEqual({ kind: "resize", pointerId: 1 });
  });
});

describe("39-B-3 PointerUp routing", () => {
  it.each(KINDS)("6/9. %s up finishes only the owner once and releases ownership", (kind) => {
    const o = owned(kind);
    const h = handlers();
    const after = vi.fn();
    routeOwnedPointerUp(o, 1, h, vi.fn(), after);
    for (const k of KINDS) expect(h[k]).toHaveBeenCalledTimes(k === kind ? 1 : 0);
    expect(after).toHaveBeenCalledTimes(1);
    expect(o.getActive()).toBeNull();
  });

  it("finish runs while owner is still active (controller not deactivated first)", () => {
    const o = owned("move");
    let seen: unknown;
    const h = handlers();
    h.move.mockImplementation(() => (seen = o.getActive()));
    routeOwnedPointerUp(o, 1, h, vi.fn(), () => {});
    expect(seen).toEqual({ kind: "move", pointerId: 1 });
  });

  it("7. no-change finish records no history and still releases ownership", () => {
    const o = owned("marquee");
    const history = { push: vi.fn() };
    const h = handlers();
    h.marquee.mockImplementation(() => {
      const change = null;
      if (change) history.push(change);
    });
    routeOwnedPointerUp(o, 1, h, vi.fn(), () => {});
    expect(history.push).not.toHaveBeenCalled();
    expect(o.getActive()).toBeNull();
  });

  it("idle up calls nothing and releases no capture", () => {
    const h = handlers();
    const after = vi.fn();
    expect(routeOwnedPointerUp(createGestureOwnership(), 1, h, vi.fn(), after)).toBeNull();
    KINDS.forEach((k) => expect(h[k]).not.toHaveBeenCalled());
    expect(after).not.toHaveBeenCalled();
  });

  it("8b. unrelated pointer up cannot finish/release the active owner or its capture", () => {
    const o = owned("rotate", 1);
    const h = handlers();
    const after = vi.fn();
    const cancel = vi.fn();
    expect(routeOwnedPointerUp(o, 2, h, cancel, after)).toBeNull();
    KINDS.forEach((k) => expect(h[k]).not.toHaveBeenCalled());
    expect(after).not.toHaveBeenCalled();
    expect(cancel).not.toHaveBeenCalled();
    expect(o.getActive()).toEqual({ kind: "rotate", pointerId: 1 });
  });

  it("10. a new gesture starts after the previous ended", () => {
    const o = owned("draw");
    routeOwnedPointerUp(o, 1, handlers(), vi.fn(), () => {});
    expect(o.begin("move", 3, () => true)).toBe(true);
    const h = handlers();
    routeOwnedPointerMove(o, 3, h);
    expect(h.move).toHaveBeenCalledTimes(1);
  });

  it("11. throwing finish: owner cancelled, cleanup ran, ownership not locked, original error", () => {
    const o = owned("resize");
    const h = handlers();
    h.resize.mockImplementation(() => {
      throw new Error("finish");
    });
    const cancel = vi.fn();
    const after = vi.fn(() => {
      throw new Error("release");
    });
    expect(() => routeOwnedPointerUp(o, 1, h, cancel, after)).toThrow("finish");
    expect(cancel).toHaveBeenCalledWith("resize", 1);
    expect(after).toHaveBeenCalledTimes(1);
    expect(o.getActive()).toBeNull();
    expect(o.begin("rotate", 2, () => true)).toBe(true);
  });

  it("lostpointercapture after intentional release finds no owner (no second cancel)", () => {
    const o = owned("move");
    const cancel = vi.fn();
    routeOwnedPointerUp(o, 1, handlers(), cancel, () => {
      expect(getOwnerFor(o, 1)).toBeNull();
    });
    expect(cancel).not.toHaveBeenCalled();
  });
});

describe("releaseCaptureSafely", () => {
  it("capture already gone: no release, no error", () => {
    const t = { hasPointerCapture: vi.fn(() => false), releasePointerCapture: vi.fn() };
    releaseCaptureSafely(t, 1);
    expect(t.releasePointerCapture).not.toHaveBeenCalled();
  });
  it("release throwing (browser already dropped capture) is swallowed", () => {
    const t = {
      hasPointerCapture: () => true,
      releasePointerCapture: () => {
        throw new Error("NotFoundError");
      },
    };
    expect(() => releaseCaptureSafely(t, 1)).not.toThrow();
    expect(() => releaseCaptureSafely(null, 1)).not.toThrow();
  });
});

describe("12. 39-B-2 capture rollback regression", () => {
  it("capture failure after start rolls back controller and ownership", () => {
    const o = createGestureOwnership();
    const cancel = vi.fn();
    const r = routeCanvasPointerDown({
      ownership: o, pointerId: 1, activeToolId: "select", isShapeDrawTool: false, shiftKey: false,
      startDraw: () => false, startMarquee: () => false, startMove: () => true,
      selectClick: vi.fn(), cancel,
    });
    expect(r.type).toBe("started");
    if (r.type !== "started") return;
    expect(captureOrRollback(o, r, () => { throw new Error("cap"); }, cancel)).toBe(false);
    expect(cancel).toHaveBeenCalledWith("move", 1);
    expect(o.getActive()).toBeNull();
  });
});
