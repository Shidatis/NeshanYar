import { describe, expect, it, vi } from "vitest";

import {
  createGestureOwnership,
  type CanvasGestureKind,
} from "./gestureOwnership";

const ok = () => true;
const KINDS: CanvasGestureKind[] = ["pan", "move", "resize", "rotate", "marquee", "draw"];

describe("gestureOwnership — required scenarios", () => {
  it("1. starts with no active gesture", () => {
    const o = createGestureOwnership();
    expect(o.getActive()).toBeNull();
    expect(o.isOwner("move", 1)).toBe(false);
  });

  it("2. successful move start creates ownership", () => {
    const o = createGestureOwnership();
    const start = vi.fn(ok);
    expect(o.begin("move", 1, start)).toBe(true);
    expect(start).toHaveBeenCalledTimes(1);
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
    expect(o.isOwner("move", 1)).toBe(true);
  });

  it("3. failed start creates no ownership", () => {
    const o = createGestureOwnership();
    const start = vi.fn(() => false);
    expect(o.begin("move", 1, start)).toBe(false);
    expect(start).toHaveBeenCalledTimes(1);
    expect(o.getActive()).toBeNull();
  });

  it("3b. only a strict true grants ownership", () => {
    const o = createGestureOwnership();
    for (const value of [1, "true", {}, undefined, null]) {
      expect(o.begin("move", 1, () => value as unknown as boolean)).toBe(false);
      expect(o.getActive()).toBeNull();
    }
  });

  it("4. resize is rejected while move is active", () => {
    const o = createGestureOwnership();
    o.begin("move", 1, ok);
    expect(o.begin("resize", 2, ok)).toBe(false);
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
  });

  it("5. rotate is rejected while resize is active", () => {
    const o = createGestureOwnership();
    o.begin("resize", 7, ok);
    expect(o.begin("rotate", 7, ok)).toBe(false);
    expect(o.getActive()).toEqual({ kind: "resize", pointerId: 7 });
  });

  it("6. an unrelated pointer does not gain ownership", () => {
    const o = createGestureOwnership();
    o.begin("resize", 7, ok);
    expect(o.isOwner("resize", 7)).toBe(true);
    expect(o.isOwner("move", 7)).toBe(false);
    expect(o.isOwner("resize", 8)).toBe(false);
    expect(o.begin("resize", 8, ok)).toBe(false);
  });

  it("7. correct release frees ownership", () => {
    const o = createGestureOwnership();
    o.begin("marquee", 3, ok);
    expect(o.release("marquee", 3)).toBe(true);
    expect(o.getActive()).toBeNull();
  });

  it("8. release with wrong kind or pointer has no effect", () => {
    const o = createGestureOwnership();
    o.begin("marquee", 3, ok);
    expect(o.release("move", 3)).toBe(false);
    expect(o.release("marquee", 4)).toBe(false);
    expect(o.getActive()).toEqual({ kind: "marquee", pointerId: 3 });
  });

  it("9. correct cancel frees ownership and returns the gesture", () => {
    const o = createGestureOwnership();
    o.begin("resize", 7, ok);
    expect(o.cancel(7)).toEqual({ kind: "resize", pointerId: 7 });
    expect(o.getActive()).toBeNull();
  });

  it("10. cancel without pointer id (Escape / tool change)", () => {
    const o = createGestureOwnership();
    o.begin("draw", 2, ok);
    expect(o.cancel()).toEqual({ kind: "draw", pointerId: 2 });
    expect(o.getActive()).toBeNull();
  });

  it("11. cancel with wrong pointer keeps the active gesture", () => {
    const o = createGestureOwnership();
    o.begin("rotate", 5, ok);
    expect(o.cancel(6)).toBeNull();
    expect(o.getActive()).toEqual({ kind: "rotate", pointerId: 5 });
  });

  it("12. a new gesture can start after release or cancel", () => {
    const o = createGestureOwnership();
    o.begin("move", 1, ok);
    o.release("move", 1);
    expect(o.begin("resize", 2, ok)).toBe(true);
    o.cancel();
    expect(o.begin("rotate", 3, ok)).toBe(true);
    expect(o.getActive()).toEqual({ kind: "rotate", pointerId: 3 });
  });

  it("13. start callback of a rejected gesture is not executed", () => {
    const o = createGestureOwnership();
    o.begin("move", 1, ok);
    const start = vi.fn(ok);
    expect(o.begin("draw", 2, start)).toBe(false);
    expect(start).not.toHaveBeenCalled();
  });

  it("14. repeated release or cancel has no effect", () => {
    const o = createGestureOwnership();
    o.begin("move", 1, ok);
    expect(o.release("move", 1)).toBe(true);
    expect(o.release("move", 1)).toBe(false);
    expect(o.cancel(1)).toBeNull();
    expect(o.cancel()).toBeNull();

    o.begin("move", 1, ok);
    expect(o.cancel()).not.toBeNull();
    expect(o.cancel()).toBeNull();
    expect(o.release("move", 1)).toBe(false);
  });

  it("15. two managers are independent", () => {
    const a = createGestureOwnership();
    const b = createGestureOwnership();
    a.begin("move", 1, ok);
    expect(b.getActive()).toBeNull();
    expect(b.begin("resize", 1, ok)).toBe(true);
    a.cancel();
    expect(b.getActive()).toEqual({ kind: "resize", pointerId: 1 });
  });

  it("16. nested begin inside start does not create a second owner", () => {
    const o = createGestureOwnership();
    const inner = vi.fn(ok);
    let nested: boolean | undefined;
    const during: unknown[] = [];

    const result = o.begin("move", 1, () => {
      nested = o.begin("resize", 2, inner);
      // Not yet published while starting
      during.push(o.getActive(), o.isOwner("move", 1), o.release("move", 1), o.cancel());
      return true;
    });

    expect(result).toBe(true);
    expect(nested).toBe(false);
    expect(inner).not.toHaveBeenCalled();
    expect(during).toEqual([null, false, false, null]);
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
  });

  it("17. exception in start leaves ownership idle and usable", () => {
    const o = createGestureOwnership();
    expect(() =>
      o.begin("move", 1, () => {
        throw new Error("boom");
      }),
    ).toThrow("boom");
    expect(o.getActive()).toBeNull();
    expect(o.begin("move", 1, ok)).toBe(true);
  });

  it("18. mutating getActive/cancel results cannot change internal state", () => {
    const o = createGestureOwnership();
    o.begin("resize", 7, ok);

    const snapshot = o.getActive() as { kind: string; pointerId: number };
    expect(Object.isFrozen(snapshot)).toBe(true);
    expect(() => {
      snapshot.pointerId = 99;
    }).toThrow();
    expect(o.getActive()).toEqual({ kind: "resize", pointerId: 7 });
    expect(o.getActive()).not.toBe(o.getActive());

    const cancelled = o.cancel(7)!;
    cancelled.pointerId = 99;
    expect(o.getActive()).toBeNull();
    expect(o.begin("move", 1, ok)).toBe(true);
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
  });
});

describe("gestureOwnership — runtime validation", () => {
  const INVALID_POINTERS = [
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
    "1",
    null,
    undefined,
    {},
  ];

  it.each(KINDS)("accepts kind %s", (kind) => {
    const o = createGestureOwnership();
    expect(o.begin(kind, 0, ok)).toBe(true);
    expect(o.isOwner(kind, 0)).toBe(true);
    expect(o.release(kind, 0)).toBe(true);
  });

  it("accepts pointer ids 0 and MAX_SAFE_INTEGER", () => {
    const o = createGestureOwnership();
    expect(o.begin("move", 0, ok)).toBe(true);
    o.cancel();
    expect(o.begin("move", Number.MAX_SAFE_INTEGER, ok)).toBe(true);
  });

  it("begin rejects invalid kind/pointer without calling start", () => {
    const o = createGestureOwnership();
    const start = vi.fn(ok);
    for (const kind of ["click", "", "Move", null, undefined, 1]) {
      expect(o.begin(kind as unknown as CanvasGestureKind, 1, start)).toBe(false);
    }
    for (const pointerId of INVALID_POINTERS) {
      expect(o.begin("move", pointerId as unknown as number, start)).toBe(false);
    }
    expect(o.begin("move", 1, undefined as unknown as () => boolean)).toBe(false);
    expect(start).not.toHaveBeenCalled();
    expect(o.getActive()).toBeNull();
  });

  it("isOwner/release/cancel reject invalid values without mutation", () => {
    const o = createGestureOwnership();
    o.begin("move", 1, ok);
    for (const pointerId of INVALID_POINTERS) {
      if (pointerId === undefined) continue; // cancel() is global by contract
      const id = pointerId as unknown as number;
      expect(o.isOwner("move", id)).toBe(false);
      expect(o.release("move", id)).toBe(false);
      expect(o.cancel(id)).toBeNull();
    }
    const badKind = "click" as unknown as CanvasGestureKind;
    expect(o.isOwner(badKind, 1)).toBe(false);
    expect(o.release(badKind, 1)).toBe(false);
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
  });

  it("exception from a nested begin attempt still leaves state clean", () => {
    const o = createGestureOwnership();
    expect(() =>
      o.begin("move", 1, () => {
        o.begin("draw", 2, ok);
        throw new Error("fail");
      }),
    ).toThrow("fail");
    expect(o.getActive()).toBeNull();
    expect(o.begin("draw", 2, ok)).toBe(true);
  });
});
