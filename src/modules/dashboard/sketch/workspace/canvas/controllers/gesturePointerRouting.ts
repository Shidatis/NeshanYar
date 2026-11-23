/**
 * Owner-based PointerMove / PointerUp routing (Stage 39-B-3).
 * Pure: no React/DOM. Uses the existing per-canvas GestureOwnership and the
 * 39-B-2 finish bridge; only the owner's callbacks are ever invoked.
 */
import type { CanvasGestureKind, GestureOwnership, ActiveCanvasGesture } from "./gestureOwnership";
import type { CancelGestureByKind } from "./gestureStartRouter";
import { cancelOwnedGesture, finishOwnedGesture } from "./gestureOwnershipBridge";

export type GestureKindHandlers = Record<CanvasGestureKind, () => void>;

/** Owner of `pointerId`, or null (idle or another pointer owns the gesture). */
export function getOwnerFor(
  ownership: GestureOwnership,
  pointerId: number,
): ActiveCanvasGesture | null {
  const active = ownership.getActive();
  return active && active.pointerId === pointerId ? { ...active } : null;
}

/** Dispatches a move ONLY to the owner kind. Returns the routed kind or null. */
export function routeOwnedPointerMove(
  ownership: GestureOwnership,
  pointerId: number,
  handlers: GestureKindHandlers,
): CanvasGestureKind | null {
  const owner = getOwnerFor(ownership, pointerId);
  if (!owner) return null;
  handlers[owner.kind]();
  return owner.kind;
}

/**
 * Finishes ONLY the owner's controller, then (finally) cancels it through the
 * existing API if finish threw, releases ownership, and runs `afterRelease`
 * (legacy refs/cursor + capture release). A throwing `afterRelease` never
 * masks the original finish error.
 */
export function routeOwnedPointerUp(
  ownership: GestureOwnership,
  pointerId: number,
  finishers: GestureKindHandlers,
  cancel: CancelGestureByKind,
  afterRelease: (owned: ActiveCanvasGesture) => void,
): ActiveCanvasGesture | null {
  const owner = getOwnerFor(ownership, pointerId);
  if (!owner) return null;
  let finishError: unknown = null;
  let threw = false;
  try {
    finishOwnedGesture(ownership, pointerId, () => finishers[owner.kind](), cancel, () => {
      try {
        afterRelease(owner);
      } catch (releaseError) {
        // Secondary cleanup error: surface only if finish itself succeeded.
        if (!threw) {
          threw = true;
          finishError = releaseError;
        }
      }
    });
  } catch (error) {
    threw = true;
    finishError = error; // original finish error wins
  }
  if (threw) throw finishError;
  return owner;
}

/** Releases capture if still held; an already-lost capture is not an error. */
export function releaseCaptureSafely(
  target: { hasPointerCapture(id: number): boolean; releasePointerCapture(id: number): void } | null,
  pointerId: number,
): void {
  if (!target) return;
  try {
    if (target.hasPointerCapture(pointerId)) target.releasePointerCapture(pointerId);
  } catch {
    // Browser already dropped capture (NotFoundError etc.): nothing to clean.
  }
}

/**
 * Central cancellation route (Stage 39-B-4) for Escape, PointerCancel,
 * LostPointerCapture, tool change and unmount.
 *
 * - Escape / tool change / unmount: `pointerId` undefined → cancels the owner.
 * - PointerCancel / LostPointerCapture: only the owner of `pointerId`.
 * - LostPointerCapture with `captureStillHeld` true is stale: the capture
 *   target currently holds capture for this pointer (a newer gesture owns it),
 *   so the late event must not cancel anything.
 *
 * Order: owner controller cancel (Workspace wrapper clears preview/temp
 * state) → ownership emptied → `afterCancel` (legacy refs/cursor, safe capture
 * release). Ownership is empty before capture is released, so the
 * lostpointercapture produced by that release finds no owner.
 */
export function routeOwnedCancel(
  ownership: GestureOwnership,
  request: { pointerId?: number; captureStillHeld?: boolean },
  cancel: CancelGestureByKind,
  afterCancel: (cancelled: ActiveCanvasGesture) => void,
): ActiveCanvasGesture | null {
  if (request.captureStillHeld) return null;
  return cancelOwnedGesture(ownership, request.pointerId, cancel, afterCancel);
}

/**
 * Exact pre-39-B-2 Escape × editable-target contract (restored in 39-B-4).
 *
 * Historical sources:
 * - Canvas Escape cancelled draw / rotate / move / resize with NO target filter.
 * - Marquee Escape lived only in Workspace's history listener, which skipped
 *   input / textarea / select / contenteditable / role=textbox.
 * - Move also had a Workspace Escape with that filter, but Canvas cancelled
 *   Move without a filter anyway — net: Move still cancelled while typing.
 *
 * So only Marquee refuses Escape while a text-editing target is focused.
 * The inconsistency across kinds is intentional preservation of the old UI.
 */
export function isTextEditingEscapeTarget(target: EventTarget | null): boolean {
  // Guard: Vitest's node env has no DOM HTMLElement; production browsers do.
  if (target == null || typeof HTMLElement === "undefined") {
    return false;
  }
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.closest(
        "input, textarea, select, " +
          '[contenteditable="true"], ' +
          '[contenteditable=""], ' +
          '[role="textbox"]',
      ) !== null)
  );
}

/**
 * Whether Escape may cancel the current owner.
 * `textEditing` comes from `isTextEditingEscapeTarget(event.target)`.
 * Only Marquee refuses Escape while typing (pre-B-2 Workspace contract).
 */
export function shouldCancelOwnerOnEscape(
  kind: CanvasGestureKind,
  textEditing: boolean,
): boolean {
  return !(kind === "marquee" && textEditing);
}