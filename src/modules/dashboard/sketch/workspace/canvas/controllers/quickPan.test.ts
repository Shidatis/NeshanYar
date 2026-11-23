import { describe, expect, it, vi } from "vitest";
import { createGestureOwnership } from "./gestureOwnership";
import { routeOwnedCancel } from "./gesturePointerRouting";
import {
  finishOwnedPan,
  canvasOwnsKeyEvent,
  isEditableKeyTarget,
  isInteractiveKeyTarget,
  panButtonsMask,
  resolvePanStartRoute,
  resolveSpaceKeyDown,
  routePanLostPointerCapture,
  shouldFitPageOnKey,
  shouldSelectHandOnKey,
} from "./quickPan";

// E-41-D-1-Fix: quick pan finish vs cancel (pure routing, no DOM).
const ok = () => true;

/** Minimal pan controller model: offset + initial offset, like SketchCanvas. */
function setup() {
  const ownership = createGestureOwnership();
  const viewport = { offsetX: 10, offsetY: 20 };
  let pan: { pointerId: number; initial: { offsetX: number; offsetY: number } } | null = null;
  const start = (pointerId: number) =>
    ownership.begin("pan", pointerId, () => {
      pan = { pointerId, initial: { ...viewport } };
      return true;
    });
  const restore = vi.fn((pointerId: number) => {
    if (pan?.pointerId === pointerId) Object.assign(viewport, pan.initial);
  });
  const cleanup = vi.fn(() => {
    pan = null;
  });
  const cancelByKind = (kind: string, pointerId: number) => {
    if (kind === "pan") restore(pointerId);
  };
  return { ownership, viewport, start, restore, cleanup, cancelByKind, getPan: () => pan };
}

describe("quick pan finish / cancel (E-41-D-1-Fix)", () => {
  it("1. pointerup finish keeps the final offset and releases ownership", () => {
    const s = setup();
    expect(s.start(1)).toBe(true);
    s.viewport.offsetX += 100;
    s.viewport.offsetY += 50;
    expect(finishOwnedPan(s.ownership, 1, s.cleanup)).toBe(true);
    expect(s.viewport).toEqual({ offsetX: 110, offsetY: 70 });
    expect(s.restore).not.toHaveBeenCalled();
    expect(s.cleanup).toHaveBeenCalledTimes(1);
    expect(s.ownership.getActive()).toBeNull();
    expect(s.getPan()).toBeNull();
  });

  it("2. unexpected lostpointercapture finishes keeping the last offset", () => {
    const s = setup();
    s.start(1);
    s.viewport.offsetX -= 40;
    expect(routePanLostPointerCapture(s.ownership, { pointerId: 1, captureStillHeld: false }, s.cleanup)).toBe("finished");
    expect(s.viewport.offsetX).toBe(-30);
    expect(s.restore).not.toHaveBeenCalled();
    expect(s.ownership.getActive()).toBeNull();
  });

  it("3. lostpointercapture after pointerup has no effect", () => {
    const s = setup();
    s.start(1);
    s.viewport.offsetX += 5;
    finishOwnedPan(s.ownership, 1, s.cleanup);
    const lostCleanup = vi.fn();
    expect(routePanLostPointerCapture(s.ownership, { pointerId: 1, captureStillHeld: false }, lostCleanup)).toBe("not-pan");
    expect(lostCleanup).not.toHaveBeenCalled();
    expect(s.viewport.offsetX).toBe(15);
  });

  it("4. stale lostpointercapture while a NEW pan holds capture is ignored", () => {
    const s = setup();
    s.start(1);
    finishOwnedPan(s.ownership, 1, s.cleanup);
    s.start(1); // new pan re-captured the same pointer
    const lostCleanup = vi.fn();
    expect(routePanLostPointerCapture(s.ownership, { pointerId: 1, captureStillHeld: true }, lostCleanup)).toBe("stale");
    expect(lostCleanup).not.toHaveBeenCalled();
    expect(s.ownership.isOwner("pan", 1)).toBe(true);
  });

  it("4b. lostpointercapture of another pointer does not end the pan", () => {
    const s = setup();
    s.start(1);
    const lostCleanup = vi.fn();
    expect(routePanLostPointerCapture(s.ownership, { pointerId: 2, captureStillHeld: false }, lostCleanup)).toBe("stale");
    expect(lostCleanup).not.toHaveBeenCalled();
    expect(s.ownership.isOwner("pan", 1)).toBe(true);
  });

  it("4c. non-pan owners are not routed here (existing cancel path stays)", () => {
    const s = setup();
    s.ownership.begin("move", 1, ok);
    const lostCleanup = vi.fn();
    expect(routePanLostPointerCapture(s.ownership, { pointerId: 1, captureStillHeld: false }, lostCleanup)).toBe("not-pan");
    expect(finishOwnedPan(s.ownership, 1, lostCleanup)).toBe(false);
    expect(lostCleanup).not.toHaveBeenCalled();
    expect(s.ownership.isOwner("move", 1)).toBe(true);
  });

  it("5-7. pointercancel / Escape / blur use the central cancel and restore the initial offset", () => {
    const s = setup();
    s.start(1);
    s.viewport.offsetX += 70;
    s.viewport.offsetY -= 30;
    const cancelled = routeOwnedCancel(s.ownership, { pointerId: 1, captureStillHeld: false }, s.cancelByKind, s.cleanup);
    expect(cancelled).toEqual({ kind: "pan", pointerId: 1 });
    expect(s.viewport).toEqual({ offsetX: 10, offsetY: 20 });
    expect(s.ownership.getActive()).toBeNull();
    // a later pointerup is a no-op
    expect(finishOwnedPan(s.ownership, 1, vi.fn())).toBe(false);
    expect(s.viewport).toEqual({ offsetX: 10, offsetY: 20 });
  });

  it("finish requires the owning pointer id", () => {
    const s = setup();
    s.start(3);
    expect(finishOwnedPan(s.ownership, 4, s.cleanup)).toBe(false);
    expect(s.ownership.isOwner("pan", 3)).toBe(true);
    expect(s.cleanup).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// E-41-D-2: Hand / Space pan routing.
// ---------------------------------------------------------------------------
describe("pan start routing (E-41-D-2)", () => {
  it("priority: middle > Space+left > Hand+left > normal tool path", () => {
    expect(resolvePanStartRoute({ button: 1, spaceHeld: true, activeToolId: "hand" })).toBe("middle");
    expect(resolvePanStartRoute({ button: 0, spaceHeld: true, activeToolId: "hand" })).toBe("space");
    expect(resolvePanStartRoute({ button: 0, spaceHeld: true, activeToolId: "rectangle" })).toBe("space");
    expect(resolvePanStartRoute({ button: 0, spaceHeld: false, activeToolId: "hand" })).toBe("hand");
    expect(resolvePanStartRoute({ button: 0, spaceHeld: false, activeToolId: "select" })).toBeNull();
    expect(resolvePanStartRoute({ button: 0, spaceHeld: false, activeToolId: "text" })).toBeNull();
    expect(resolvePanStartRoute({ button: 2, spaceHeld: true, activeToolId: "hand" })).toBeNull();
  });

  it("drag button mask: left pans watch bit 1, middle pans bit 4", () => {
    expect(panButtonsMask("middle")).toBe(4);
    expect(panButtonsMask("space")).toBe(1);
    expect(panButtonsMask("hand")).toBe(1);
  });

  it("a left pan (Hand / Space) shares ownership: no second pan, no other gesture", () => {
    const ownership = createGestureOwnership();
    expect(ownership.begin("pan", 1, ok)).toBe(true);
    expect(ownership.begin("pan", 2, ok)).toBe(false);
    expect(ownership.begin("move", 1, ok)).toBe(false);
    expect(finishOwnedPan(ownership, 1, vi.fn())).toBe(true);
    expect(ownership.begin("move", 1, ok)).toBe(true);
  });
});

describe("Space / H keyboard routing (E-41-D-2)", () => {
  const el = (match: boolean, contentEditable = false) => ({
    isContentEditable: contentEditable,
    closest: (selector: string) => (match && selector.includes("textarea") ? {} : null),
  });

  it("editable targets: form controls, contenteditable, Sketch text editor", () => {
    expect(isEditableKeyTarget(el(true))).toBe(true);
    expect(isEditableKeyTarget(el(false, true))).toBe(true);
    expect(isEditableKeyTarget(el(false))).toBe(false);
    expect(isEditableKeyTarget(null)).toBe(false);
    expect(isEditableKeyTarget({})).toBe(false);
  });

  const base = { code: "Space", repeat: false, editable: false, inSketch: true, held: false };
  it("Space enters once; repeat / held only consume; typing or outside Sketch is native", () => {
    expect(resolveSpaceKeyDown(base)).toBe("enter");
    expect(resolveSpaceKeyDown({ ...base, repeat: true })).toBe("consume");
    expect(resolveSpaceKeyDown({ ...base, held: true })).toBe("consume");
    expect(resolveSpaceKeyDown({ ...base, editable: true })).toBe("ignore");
    expect(resolveSpaceKeyDown({ ...base, inSketch: false })).toBe("ignore");
    expect(resolveSpaceKeyDown({ ...base, code: "KeyA" })).toBe("ignore");
  });

  const h = {
    code: "KeyH", repeat: false, editable: false, inSketch: true,
    ctrlKey: false, metaKey: false, altKey: false, shiftKey: false,
    activeToolId: "select", gestureActive: false,
  };
  it("H selects Hand only when idle, plain, not typing, inside Sketch", () => {
    expect(shouldSelectHandOnKey(h)).toBe(true);
    expect(shouldSelectHandOnKey({ ...h, activeToolId: "rectangle" })).toBe(true);
    expect(shouldSelectHandOnKey({ ...h, activeToolId: "hand" })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, repeat: true })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, editable: true })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, inSketch: false })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, gestureActive: true })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, ctrlKey: true })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, metaKey: true })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, altKey: true })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, shiftKey: true })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, code: "KeyV" })).toBe(false);
  });
});

describe("focused controls and keyboard ownership (E-41-D-2-Fix)", () => {
  /** Fake element whose closest() matches when one selector part equals `token`. */
  const node = (token: string | null, contentEditable = false) => ({
    isContentEditable: contentEditable,
    closest: (selector: string) =>
      token !== null && selector.split(",").map((part) => part.trim()).includes(token) ? {} : null,
  });

  it("buttons, tabs, links, form controls and control roles are interactive", () => {
    for (const token of [
      "button", "a[href]", "input", "select", "textarea",
      '[role="button"]', '[role="tab"]', '[role="checkbox"]', '[role="radio"]',
      '[role="switch"]', '[role="menuitem"]', '[role="option"]', '[role="textbox"]',
      '[role="combobox"]', '[role="slider"]', '[role="spinbutton"]',
      '[contenteditable="true"]',
    ]) {
      expect(isInteractiveKeyTarget(node(token))).toBe(true);
    }
    expect(isInteractiveKeyTarget(node(null, true))).toBe(true);
    expect(isInteractiveKeyTarget(node("div"))).toBe(false);
    expect(isInteractiveKeyTarget(node(null))).toBe(false);
    expect(isInteractiveKeyTarget(null)).toBe(false);
  });

  it("a focused button / tab is not editable but keeps Space (no consume, no pan)", () => {
    const tab = node('[role="tab"]');
    expect(isEditableKeyTarget(tab)).toBe(false);
    expect(
      resolveSpaceKeyDown({
        code: "Space", repeat: false, held: false, editable: false,
        interactive: isInteractiveKeyTarget(tab), inSketch: true,
      }),
    ).toBe("ignore");
  });

  const free = {
    targetDocumentLevel: true, targetInCanvas: false,
    activeDocumentLevel: true, activeInCanvas: false, canvasInteracted: true,
  };
  it("body focus is Sketch only after the last pointer-down landed on the canvas", () => {
    expect(canvasOwnsKeyEvent(free)).toBe(true);
    expect(canvasOwnsKeyEvent({ ...free, canvasInteracted: false })).toBe(false);
  });

  it("focus inside the canvas owns the key; any other focused element does not", () => {
    expect(canvasOwnsKeyEvent({ ...free, canvasInteracted: false, activeDocumentLevel: false, activeInCanvas: true })).toBe(true);
    expect(canvasOwnsKeyEvent({ ...free, targetDocumentLevel: false, targetInCanvas: true, canvasInteracted: false })).toBe(true);
    // A toolbar button / tab / panel control keeps focus: never the canvas.
    expect(canvasOwnsKeyEvent({ ...free, activeDocumentLevel: false })).toBe(false);
    expect(canvasOwnsKeyEvent({ ...free, targetDocumentLevel: false })).toBe(false);
  });

  const space = { code: "Space", repeat: false, editable: false, inSketch: true, held: false };
  it("Ctrl / Alt / Meta + Space never pan; plain Space and Shift + Space do", () => {
    expect(resolveSpaceKeyDown({ ...space, ctrlKey: true })).toBe("ignore");
    expect(resolveSpaceKeyDown({ ...space, altKey: true })).toBe("ignore");
    expect(resolveSpaceKeyDown({ ...space, metaKey: true })).toBe("ignore");
    expect(resolveSpaceKeyDown({ ...space, ctrlKey: false, altKey: false, metaKey: false })).toBe("enter");
    expect(resolveSpaceKeyDown({ ...space, interactive: false })).toBe("enter");
  });

  it("H on a focused control or with no canvas ownership keeps the key", () => {
    const h = {
      code: "KeyH", repeat: false, editable: false, inSketch: true,
      ctrlKey: false, metaKey: false, altKey: false, shiftKey: false,
      activeToolId: "select", gestureActive: false,
    };
    expect(shouldSelectHandOnKey(h)).toBe(true);
    expect(shouldSelectHandOnKey({ ...h, interactive: true })).toBe(false);
    expect(shouldSelectHandOnKey({ ...h, inSketch: canvasOwnsKeyEvent({ ...free, canvasInteracted: false }) })).toBe(false);
  });
});

describe("E-41-E-1 Shift+F4 Fit to Page shortcut", () => {
  const key = {
    code: "F4",
    repeat: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: true,
    editable: false,
    interactive: false,
    inSketch: true,
    gestureActive: false,
  };

  it("runs only for plain Shift+F4 in the Sketch interaction scope", () => {
    expect(shouldFitPageOnKey(key)).toBe(true);
    expect(shouldFitPageOnKey({ ...key, shiftKey: false })).toBe(false);
    expect(shouldFitPageOnKey({ ...key, ctrlKey: true })).toBe(false);
    expect(shouldFitPageOnKey({ ...key, altKey: true })).toBe(false);
    expect(shouldFitPageOnKey({ ...key, metaKey: true })).toBe(false);
    expect(shouldFitPageOnKey({ ...key, repeat: true })).toBe(false);
    expect(shouldFitPageOnKey({ ...key, code: "F5" })).toBe(false);
    expect(shouldFitPageOnKey({ ...key, inSketch: false })).toBe(false);
  });

  it("is ignored in the text editor, inputs and focused controls", () => {
    const editor = { isContentEditable: false, closest: (s: string) => (s.includes("[data-sketch-text-editor]") ? {} : null) };
    expect(shouldFitPageOnKey({ ...key, editable: isEditableKeyTarget(editor) })).toBe(false);
    expect(shouldFitPageOnKey({ ...key, interactive: true })).toBe(false);
  });

  it("is ignored during an active gesture", () => {
    expect(shouldFitPageOnKey({ ...key, gestureActive: true })).toBe(false);
  });

  it("does not overlap the H / Space shortcuts", () => {
    expect(shouldSelectHandOnKey({ ...key, activeToolId: "select" })).toBe(false);
    expect(resolveSpaceKeyDown({ ...key, held: false })).toBe("ignore");
    expect(shouldFitPageOnKey({ ...key, code: "KeyH" })).toBe(false);
    expect(shouldFitPageOnKey({ ...key, code: "Space" })).toBe(false);
  });
});
