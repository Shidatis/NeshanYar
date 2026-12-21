import { describe, expect, it, vi } from "vitest";
import { createGestureOwnership } from "./gestureOwnership";
import {
  cancelOwnedGesture,
  captureOrRollback,
  finishOwnedGesture,
  runFinishWithCleanup,
} from "./gestureOwnershipBridge";

// Pure simulation of the SketchCanvas bridge. This is NOT DOM/pointer-capture verification.
function owned(kind: "move" | "resize" | "rotate" | "marquee" | "draw" = "move", id = 1) {
  const ownership = createGestureOwnership();
  ownership.begin(kind, id, () => true);
  return ownership;
}

describe("captureOrRollback", () => {
  it("16. successful capture keeps ownership", () => {
    const o = owned();
    const cancel = vi.fn();
    expect(captureOrRollback(o, { kind: "move", pointerId: 1 }, () => {}, cancel)).toBe(true);
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
    expect(cancel).not.toHaveBeenCalled();
  });

  it("17. capture failure cancels controller and empties ownership", () => {
    const o = owned("draw", 4);
    const cancel = vi.fn();
    const ok = captureOrRollback(o, { kind: "draw", pointerId: 4 }, () => { throw new Error("x"); }, cancel);
    expect(ok).toBe(false);
    expect(cancel).toHaveBeenCalledWith("draw", 4);
    expect(o.getActive()).toBeNull();
  });

  it("18. capture failure empties ownership even if cancel throws", () => {
    const o = owned();
    expect(() =>
      captureOrRollback(o, { kind: "move", pointerId: 1 }, () => { throw new Error("cap"); }, () => { throw new Error("cancel"); }),
    ).toThrow("cancel");
    expect(o.getActive()).toBeNull();
  });
});

describe("finishOwnedGesture (pointerup bridge)", () => {
  it("19. finish runs before ownership release", () => {
    const o = owned();
    const seen: unknown[] = [];
    finishOwnedGesture(o, 1, () => seen.push(o.getActive()), vi.fn());
    expect(seen).toEqual([{ kind: "move", pointerId: 1 }]);
    expect(o.getActive()).toBeNull();
  });

  it("20. ownership released even when finish produced no change", () => {
    const o = owned("marquee");
    const cancel = vi.fn();
    expect(finishOwnedGesture(o, 1, () => undefined, cancel)).toEqual({ kind: "marquee", pointerId: 1 });
    expect(o.getActive()).toBeNull();
    expect(cancel).not.toHaveBeenCalled();
  });

  it("21. throwing finish cancels owner controller, releases, rethrows", () => {
    const o = owned("rotate", 2);
    const cancel = vi.fn();
    const after = vi.fn();
    expect(() => finishOwnedGesture(o, 2, () => { throw new Error("f"); }, cancel, after)).toThrow("f");
    expect(cancel).toHaveBeenCalledWith("rotate", 2);
    expect(o.getActive()).toBeNull();
    expect(after).toHaveBeenCalledWith({ kind: "rotate", pointerId: 2 }, false);
  });

  it("22. pointerup of an unrelated pointer does not end the owner", () => {
    const o = owned("move", 1);
    const cancel = vi.fn();
    expect(finishOwnedGesture(o, 7, () => {}, cancel)).toBeNull();
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
    expect(cancel).not.toHaveBeenCalled();
  });

  it("23. ownership is released before capture release, so lostcapture is a no-op", () => {
    const o = owned("resize", 3);
    const cancel = vi.fn();
    let lost: unknown = "not-run";
    finishOwnedGesture(o, 3, () => {}, cancel, () => {
      // simulated synchronous lostpointercapture fired by releasePointerCapture
      lost = cancelOwnedGesture(o, 3, cancel);
    });
    expect(lost).toBeNull();
    expect(cancel).not.toHaveBeenCalled();
  });
});

describe("cancelOwnedGesture (cancel/lostcapture/Escape/tool/unmount)", () => {
  it("24. pointercancel of owner cancels controller and empties ownership", () => {
    const o = owned("draw", 5);
    const cancel = vi.fn();
    const after = vi.fn();
    expect(cancelOwnedGesture(o, 5, cancel, after)).toEqual({ kind: "draw", pointerId: 5 });
    expect(cancel).toHaveBeenCalledWith("draw", 5);
    expect(after).toHaveBeenCalledTimes(1);
    expect(o.getActive()).toBeNull();
  });

  it("25. cancel of an unrelated pointer leaves the owner alone", () => {
    const o = owned("move", 1);
    const cancel = vi.fn();
    expect(cancelOwnedGesture(o, 2, cancel)).toBeNull();
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
    expect(cancel).not.toHaveBeenCalled();
  });

  it("26. Escape/unmount (no pointer) cancels any owner once", () => {
    const o = owned("marquee", 8);
    const cancel = vi.fn();
    cancelOwnedGesture(o, undefined, cancel);
    cancelOwnedGesture(o, undefined, cancel);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(o.getActive()).toBeNull();
  });

  it("27. ownership empties even if controller cancel throws", () => {
    const o = owned();
    const after = vi.fn();
    expect(() => cancelOwnedGesture(o, 1, () => { throw new Error("c"); }, after)).toThrow("c");
    expect(o.getActive()).toBeNull();
    expect(after).toHaveBeenCalledTimes(1);
  });

  it("28. idle cancel is a no-op", () => {
    const cancel = vi.fn();
    expect(cancelOwnedGesture(createGestureOwnership(), undefined, cancel)).toBeNull();
    expect(cancel).not.toHaveBeenCalled();
  });
});

describe("runFinishWithCleanup (Workspace finish wrapper)", () => {
  // Fake controller whose finish resets its own state and then throws.
  function fakeController() {
    let active = true;
    return {
      finish: vi.fn(() => {
        active = false;
        throw new Error("finish failed");
      }),
      cancel: vi.fn(() => {
        const was = active;
        active = false;
        return was;
      }),
      isActive: () => active,
    };
  }

  it("29. throwing finish after internal reset still clears preview/ref and adds no document change", () => {
    const c = fakeController();
    const setPreview = vi.fn();
    const applyChange = vi.fn();
    const ref = { current: { pointerId: 1 } as { pointerId: number } | null };
    const handleEnd = () => {
      const change = runFinishWithCleanup(() => c.finish(), [
        () => c.cancel(),
        () => {
          ref.current = null;
        },
        () => setPreview(null),
      ]);
      if (change) applyChange(change);
    };
    expect(handleEnd).toThrow("finish failed");
    expect(c.cancel).toHaveReturnedWith(false);
    expect(setPreview).toHaveBeenCalledWith(null);
    expect(ref.current).toBeNull();
    expect(applyChange).not.toHaveBeenCalled();
    expect(c.isActive()).toBe(false);
  });

  it("30. a throwing cleanup step does not skip later steps; original error wins", () => {
    const later = vi.fn();
    expect(() =>
      runFinishWithCleanup(() => { throw new Error("orig"); }, [() => { throw new Error("c"); }, later]),
    ).toThrow("orig");
    expect(later).toHaveBeenCalledTimes(1);
  });

  it("31. successful finish runs no cleanup and returns the result (null too)", () => {
    const step = vi.fn();
    expect(runFinishWithCleanup(() => null, [step])).toBeNull();
    expect(runFinishWithCleanup(() => 5, [step])).toBe(5);
    expect(step).not.toHaveBeenCalled();
  });

  it("32. full chain: throwing Workspace finish inside the canvas pointerup bridge leaves no owner/ref/capture", () => {
    const o = owned("move", 1);
    const c = fakeController();
    const setPreview = vi.fn();
    const legacyRef = { current: 1 as number | null };
    let captured = true;
    const order: string[] = [];
    const workspaceEnd = () =>
      runFinishWithCleanup(() => c.finish(), [() => c.cancel(), () => setPreview(null)]);
    const cancelKind = vi.fn(() => {
      order.push("controller-cancel");
      c.cancel();
    });
    expect(() =>
      finishOwnedGesture(o, 1, workspaceEnd, cancelKind, (g) => {
        order.push(`release:${String(o.getActive())}`);
        if (g) legacyRef.current = null;
        captured = false;
        // simulated lostpointercapture after the intentional release
        expect(cancelOwnedGesture(o, 1, cancelKind)).toBeNull();
      }),
    ).toThrow("finish failed");
    expect(order).toEqual(["controller-cancel", "release:null"]);
    expect(cancelKind).toHaveBeenCalledTimes(1);
    expect(setPreview).toHaveBeenCalledWith(null);
    expect(o.getActive()).toBeNull();
    expect(legacyRef.current).toBeNull();
    expect(captured).toBe(false);
  });
});

describe("cancel order", () => {
  it("33. controller cancel runs while owner still set, ownership empty before capture release", () => {
    const o = owned("rotate", 2);
    const seen: string[] = [];
    cancelOwnedGesture(
      o,
      2,
      () => seen.push(`cancel owner=${o.getActive()?.kind}`),
      () => seen.push(`after owner=${String(o.getActive())}`),
    );
    expect(seen).toEqual(["cancel owner=rotate", "after owner=null"]);
  });

  it("34. second drag starts cleanly after the first ends", () => {
    const o = createGestureOwnership();
    expect(o.begin("move", 1, () => true)).toBe(true);
    finishOwnedGesture(o, 1, () => {}, vi.fn());
    expect(o.begin("move", 1, () => true)).toBe(true);
    expect(o.getActive()).toEqual({ kind: "move", pointerId: 1 });
  });
});
