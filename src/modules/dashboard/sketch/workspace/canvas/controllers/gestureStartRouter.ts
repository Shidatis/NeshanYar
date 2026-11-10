/**
 * Pure start routing for canvas pointer-down (Stage 39-B-2 / 40).
 *
 * Decides which gesture may start for a primary pointer-down and starts it
 * through the canvas GestureOwnership. No React, DOM or store dependencies:
 * the actual controller starts and the selection click are injected.
 */

import {
  isValidPointerId,
  type CanvasGestureKind,
  type GestureOwnership,
} from "./gestureOwnership";

export type GestureStartResult =
  | { type: "started"; kind: CanvasGestureKind; pointerId: number }
  | { type: "selection"; pointerId: number }
  /** Text tool placed an inline editor (no pointer ownership, Stage 40-B). */
  | { type: "text"; pointerId: number }
  | {
      type: "ignored";
      reason:
        | "invalid-pointer"
        | "busy"
        | "tool"
        | "not-started"
        | "outside-page";
    };

/** Cancels the controller of `kind` through its existing cancel API. */
export type CancelGestureByKind = (
  kind: CanvasGestureKind,
  pointerId: number,
) => void;

/**
 * `ownership.begin` with controller cleanup when `start` throws.
 *
 * The ownership manager already returns to idle on a throwing start, but it
 * cannot reset a partially started controller. The matching controller is
 * cancelled through its own API and the original error is rethrown.
 */
export function beginOwnedGesture(
  ownership: GestureOwnership,
  kind: CanvasGestureKind,
  pointerId: number,
  start: () => boolean,
  cancel: CancelGestureByKind,
): boolean {
  try {
    return ownership.begin(kind, pointerId, start);
  } catch (error) {
    try {
      cancel(kind, pointerId);
    } finally {
      // Defensive: begin never publishes an owner on throw.
      ownership.cancel(pointerId);
    }
    throw error;
  }
}

export interface CanvasPointerDownInput {
  ownership: GestureOwnership;
  pointerId: number;
  activeToolId: string | undefined;
  /**
   * True when `activeToolId` is a shape-draw tool from the Tool Registry
   * (rectangle, circle, ellipse, triangle, pentagon, star). Not text/hand/ruler.
   */
  isShapeDrawTool: boolean;
  shiftKey: boolean;
  /**
   * Stage 40-B: whether the press is inside the page rectangle. Defaults to
   * true. Outside the page only the select tool may act (marquee from the
   * pasteboard / clearing click); draw and text never create items there.
   */
  pointInsidePage?: boolean;
  /**
   * Stage 40-B: text tool click. Places the inline editor at the press point.
   * Not a pointer gesture: it never takes GestureOwnership.
   */
  placeText?: () => boolean;
  /**
   * Stage 40-D: text tool press on an existing text item enters its edit
   * mode (no ownership). Returns true when it did.
   */
  editTextAt?: () => boolean;
  /**
   * Stage 40-D: text tool press on empty space, started as an owned "draw"
   * gesture (click = Artistic, drag = Paragraph frame, decided on release).
   * When given it replaces `placeText`.
   */
  startText?: () => boolean;
  startDraw: () => boolean;
  startMarquee: () => boolean;
  startMove: () => boolean;
  /** Existing selection click (onDocumentPointerDown). */
  selectClick: () => void;
  cancel: CancelGestureByKind;
}

/**
 * Priority:
 * - shape-draw tools: draw only;
 * - select tool: marquee first (its controller decides empty space vs shape),
 *   then move when Shift is not held, otherwise the selection click;
 * - text tool: inline editor placement (no ownership), inside the page only;
 * - hand / commands / unknown: ignored (no gesture, never a marquee).
 * - outside the page: only the select tool proceeds.
 * While any gesture is owned nothing starts and no selection click runs.
 */
export function routeCanvasPointerDown(
  input: CanvasPointerDownInput,
): GestureStartResult {
  const { ownership, pointerId, cancel } = input;

  if (!isValidPointerId(pointerId)) {
    return { type: "ignored", reason: "invalid-pointer" };
  }

  if (ownership.getActive() !== null) {
    return { type: "ignored", reason: "busy" };
  }

  const tryStart = (kind: CanvasGestureKind, start: () => boolean) =>
    beginOwnedGesture(ownership, kind, pointerId, start, cancel);

  const insidePage = input.pointInsidePage !== false;

  if (input.isShapeDrawTool) {
    if (!insidePage) {
      return { type: "ignored", reason: "outside-page" };
    }

    return tryStart("draw", input.startDraw)
      ? { type: "started", kind: "draw", pointerId }
      : { type: "ignored", reason: "not-started" };
  }

  if (input.activeToolId === "text" && (input.startText || input.placeText)) {
    if (!insidePage) {
      return { type: "ignored", reason: "outside-page" };
    }

    if (input.editTextAt?.()) {
      return { type: "text", pointerId };
    }

    if (input.startText) {
      return tryStart("draw", input.startText)
        ? { type: "started", kind: "draw", pointerId }
        : { type: "ignored", reason: "not-started" };
    }

    return input.placeText!()
      ? { type: "text", pointerId }
      : { type: "ignored", reason: "not-started" };
  }

  if (input.activeToolId !== "select") {
    return { type: "ignored", reason: "tool" };
  }

  if (tryStart("marquee", input.startMarquee)) {
    return { type: "started", kind: "marquee", pointerId };
  }

  if (!input.shiftKey && tryStart("move", input.startMove)) {
    return { type: "started", kind: "move", pointerId };
  }

  input.selectClick();
  return { type: "selection", pointerId };
}
