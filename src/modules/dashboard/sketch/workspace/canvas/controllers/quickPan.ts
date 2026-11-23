/**
 * Quick pan finish routing (E-41-D-1-Fix).
 *
 * A quick pan has two different endings:
 * - finish (pointerup, middle button released during a move, unexpected
 *   lostpointercapture): ownership is released and the CURRENT viewport is
 *   kept; no restore is requested.
 * - cancel (pointercancel, Escape, window blur, tool change, unmount): goes
 *   through the central `routeOwnedCancel` path, which restores the viewport
 *   captured at pan start.
 *
 * Only pan is routed here; every other gesture keeps its existing finish and
 * cancellation paths. No React, DOM, stores or viewport state.
 */
import type { GestureOwnership } from "./gestureOwnership";

/**
 * Finish the owned pan of `pointerId` without restoring the viewport.
 * Ownership is released BEFORE `cleanup` runs, so a lostpointercapture caused
 * by the cleanup's capture release finds no owner and is a no-op.
 * Returns false (and does nothing) unless pan is owned by this pointer.
 */
export function finishOwnedPan(
  ownership: GestureOwnership,
  pointerId: number,
  cleanup: () => void,
): boolean {
  if (!ownership.isOwner("pan", pointerId)) return false;
  ownership.release("pan", pointerId);
  cleanup();
  return true;
}

export type PanLostCaptureResult = "not-pan" | "stale" | "finished";

/**
 * lostpointercapture routing for quick pan.
 * - "not-pan": no pan is owned; the caller keeps its existing path.
 * - "stale": a pan is owned but this event must not end it (another pointer,
 *   or the svg still/again holds capture for this pointer).
 * - "finished": unexpected capture loss of the owned pan; finished keeping
 *   the last viewport.
 */
export function routePanLostPointerCapture(
  ownership: GestureOwnership,
  request: { pointerId: number; captureStillHeld: boolean },
  cleanup: () => void,
): PanLostCaptureResult {
  const active = ownership.getActive();
  if (!active || active.kind !== "pan") return "not-pan";
  if (active.pointerId !== request.pointerId || request.captureStillHeld) {
    return "stale";
  }
  return finishOwnedPan(ownership, request.pointerId, cleanup)
    ? "finished"
    : "stale";
}

// ---------------------------------------------------------------------------
// E-41-D-2: Hand tool + temporary Space pan routing (pure, no DOM/React).
// All three pans (middle, Space+left, Hand+left) start through the same
// SketchCanvas `startPan` and finish/cancel through the functions above.
// ---------------------------------------------------------------------------

export type PanStartRoute = "middle" | "space" | "hand";

/**
 * Which pan (if any) a pointer-down starts. Priority (after "another gesture
 * is active", which `ownership.begin` enforces): middle button, then
 * Space + left, then Hand + left. `null` = the normal tool path.
 */
export function resolvePanStartRoute(input: {
  button: number;
  spaceHeld: boolean;
  activeToolId: string | undefined;
}): PanStartRoute | null {
  if (input.button === 1) return "middle";
  if (input.button !== 0) return null;
  if (input.spaceHeld) return "space";
  if (input.activeToolId === "hand") return "hand";
  return null;
}

/** `event.buttons` bit of the button driving the pan (left 1, middle 4). */
export function panButtonsMask(route: PanStartRoute): number {
  return route === "middle" ? 4 : 1;
}

const EDITABLE_KEY_TARGET_SELECTOR =
  "input, textarea, select, " +
  '[contenteditable="true"], [contenteditable=""], ' +
  '[role="textbox"], [data-sketch-text-editor]';

/**
 * True when a key event target is a typing surface (form controls,
 * contenteditable, role=textbox, the Sketch inline text editor): Space and H
 * keep their native behaviour there. Duck-typed so it runs without a DOM.
 */
export function isEditableKeyTarget(target: unknown): boolean {
  if (target === null || typeof target !== "object") return false;
  const element = target as {
    isContentEditable?: unknown;
    closest?: (selector: string) => unknown;
  };
  if (element.isContentEditable === true) return true;
  return (
    typeof element.closest === "function" &&
    element.closest(EDITABLE_KEY_TARGET_SELECTOR) != null
  );
}

const INTERACTIVE_KEY_TARGET_SELECTOR =
  "button, a[href], input, select, textarea, summary, " +
  '[contenteditable="true"], [contenteditable=""], ' +
  '[role="button"], [role="tab"], [role="link"], [role="checkbox"], ' +
  '[role="radio"], [role="switch"], [role="menuitem"], ' +
  '[role="menuitemcheckbox"], [role="menuitemradio"], [role="option"], ' +
  '[role="textbox"], [role="combobox"], [role="slider"], ' +
  '[role="spinbutton"], [role="searchbox"], [role="row"], ' +
  '[role="gridcell"], [role="treeitem"]';

/**
 * E-41-D-2-Fix: true for a focusable control whose own keyboard behaviour
 * (Space / Enter activation, typing, toggling) must win over the canvas
 * shortcuts: buttons, tabs, links, form controls, contenteditable and the
 * equivalent ARIA roles. Duck-typed so it runs without a DOM.
 */
export function isInteractiveKeyTarget(target: unknown): boolean {
  if (target === null || typeof target !== "object") return false;
  const element = target as {
    isContentEditable?: unknown;
    closest?: (selector: string) => unknown;
  };
  if (element.isContentEditable === true) return true;
  return (
    typeof element.closest === "function" &&
    element.closest(INTERACTIVE_KEY_TARGET_SELECTOR) != null
  );
}

/**
 * E-41-D-2-Fix keyboard ownership. Canvas shortcuts apply only when neither
 * the event target nor the focused element is some other focused element
 * (both are the document level or inside the canvas), and either focus is
 * inside the canvas or the last pointer-down landed on the canvas. The
 * document body alone is never assumed to be Sketch.
 */
export function canvasOwnsKeyEvent(input: {
  targetDocumentLevel: boolean;
  targetInCanvas: boolean;
  activeDocumentLevel: boolean;
  activeInCanvas: boolean;
  /** Last pointer-down landed on the canvas. */
  canvasInteracted: boolean;
}): boolean {
  if (!(input.targetDocumentLevel || input.targetInCanvas)) return false;
  if (!(input.activeDocumentLevel || input.activeInCanvas)) return false;
  return input.targetInCanvas || input.activeInCanvas || input.canvasInteracted;
}

export interface PanKeyInput {
  code: string;
  repeat: boolean;
  /** Target is a typing surface (see isEditableKeyTarget). */
  editable: boolean;
  /** Target / focused element is a control (see isInteractiveKeyTarget). */
  interactive?: boolean;
  /** Sketch canvas owns the key (see canvasOwnsKeyEvent). */
  inSketch: boolean;
}

/**
 * Space keydown decision:
 * - "enter": start the temporary pan mode (first, non-repeat press);
 * - "consume": already held / auto-repeat: swallow only (no new state);
 * - "ignore": not Space, typing, a focused control, outside Sketch, or
 *   Ctrl / Alt / Meta + Space: native behaviour.
 */
export function resolveSpaceKeyDown(
  input: PanKeyInput & {
    held: boolean;
    ctrlKey?: boolean;
    altKey?: boolean;
    metaKey?: boolean;
  },
): "enter" | "consume" | "ignore" {
  if (
    input.code !== "Space" ||
    input.editable ||
    input.interactive === true ||
    !input.inSketch ||
    input.ctrlKey === true ||
    input.altKey === true ||
    input.metaKey === true
  ) {
    return "ignore";
  }
  if (input.repeat || input.held) return "consume";
  return "enter";
}

/**
 * H selects the existing Hand tool: plain H only (no modifiers, no repeat),
 * never while typing or outside Sketch, never when Hand is already active
 * and never while another gesture is running (a tool change would cancel it).
 * A focused control (button, tab, ...) keeps the key (E-41-D-2-Fix).
 */
export function shouldSelectHandOnKey(
  input: PanKeyInput & {
    ctrlKey: boolean;
    metaKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
    activeToolId: string | undefined;
    gestureActive: boolean;
  },
): boolean {
  return (
    input.code === "KeyH" &&
    !input.repeat &&
    !input.ctrlKey &&
    !input.metaKey &&
    !input.altKey &&
    !input.shiftKey &&
    !input.editable &&
    input.interactive !== true &&
    input.inSketch &&
    input.activeToolId !== "hand" &&
    !input.gestureActive
  );
}

/**
 * E-41-E-1: Shift+F4 (CorelDRAW "Zoom to Page") runs Fit to Page. Exactly
 * Shift (no Ctrl / Alt / Meta), no auto-repeat; never while typing, on a
 * focused control, outside Sketch or while a gesture is running. Hand, H
 * and Space are unaffected (different keys, no tool change).
 */
export function shouldFitPageOnKey(
  input: PanKeyInput & {
    ctrlKey: boolean;
    metaKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
    gestureActive: boolean;
  },
): boolean {
  return (
    input.code === "F4" &&
    input.shiftKey &&
    !input.repeat &&
    !input.ctrlKey &&
    !input.metaKey &&
    !input.altKey &&
    !input.editable &&
    input.interactive !== true &&
    input.inSketch &&
    !input.gestureActive
  );
}
