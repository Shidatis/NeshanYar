/**
 * TEMPORARY compatibility bridge (Stage 39-B-2).
 *
 * PointerMove/PointerUp/Cancel/LostPointerCapture/Escape still use the old
 * SketchCanvas wiring. These helpers keep GestureOwnership in sync with that
 * wiring until the central router replaces it (39-B-3 / 39-B-4), at which
 * point this file can be removed.
 */

import type { ActiveCanvasGesture, GestureOwnership } from "./gestureOwnership";
import type { CancelGestureByKind } from "./gestureStartRouter";

/**
 * Establishes pointer capture after a successful start. If capture throws,
 * the started controller is cancelled and ownership released (full rollback).
 */
export function captureOrRollback(
  ownership: GestureOwnership,
  gesture: ActiveCanvasGesture,
  capture: () => void,
  cancel: CancelGestureByKind,
): boolean {
  try {
    capture();
    return true;
  } catch {
    try {
      cancel(gesture.kind, gesture.pointerId);
    } finally {
      ownership.cancel(gesture.pointerId);
    }
    return false;
  }
}

/**
 * Runs the existing pointer-up logic and then releases ownership of this
 * pointer, even when finish returns null/no change. If `finish` throws, the
 * owner's controller is cancelled through its existing API; ownership is
 * always released. Ownership is released BEFORE `afterRelease` (capture
 * release), so a following lostpointercapture finds no owner and does not
 * cancel a second time.
 */
export function finishOwnedGesture(
  ownership: GestureOwnership,
  pointerId: number,
  finish: () => void,
  cancel: CancelGestureByKind,
  afterRelease?: (owned: ActiveCanvasGesture | null, completed: boolean) => void,
): ActiveCanvasGesture | null {
  const active = ownership.getActive();
  const owned =
    active && active.pointerId === pointerId ? { ...active } : null;

  let completed = false;
  try {
    finish();
    completed = true;
  } finally {
    try {
      if (owned && !completed) {
        cancel(owned.kind, owned.pointerId);
      }
    } finally {
      if (owned) {
        ownership.release(owned.kind, owned.pointerId);
      }
      afterRelease?.(owned, completed);
    }
  }
  return owned;
}

/**
 * Cancels the owned gesture (optionally only for `pointerId`).
 * Order: controller cancel (preview cleared by the cancel callback) →
 * ownership emptied → `afterCancel` (legacy refs/cursor, capture release).
 * Ownership is emptied even if the controller cancel throws, and BEFORE the
 * capture release, so a resulting lostpointercapture is a no-op.
 */
export function cancelOwnedGesture(
  ownership: GestureOwnership,
  pointerId: number | undefined,
  cancel: CancelGestureByKind,
  afterCancel?: (cancelled: ActiveCanvasGesture) => void,
): ActiveCanvasGesture | null {
  const active = ownership.getActive();
  if (!active) return null;
  if (pointerId !== undefined && active.pointerId !== pointerId) return null;

  const gesture: ActiveCanvasGesture = { ...active };
  let cancelFailed = false;
  try {
    cancel(gesture.kind, gesture.pointerId);
  } catch (error) {
    cancelFailed = true;
    throw error;
  } finally {
    ownership.cancel(gesture.pointerId);
    try {
      afterCancel?.(gesture);
    } catch (cleanupError) {
      // Never mask the original controller-cancel error (39-B-4).
      if (!cancelFailed) throw cleanupError;
    }
  }
  return gesture;
}

/**
 * Workspace finish wrapper. Runs `finish`; if it throws, every cleanup step
 * runs (each isolated, so a throwing step cannot skip the others, e.g. the
 * preview clear still runs when the controller cancel returns false or
 * throws after an internal reset), then the original error is rethrown.
 * No cleanup runs on success.
 */
export function runFinishWithCleanup<T>(
  finish: () => T,
  cleanup: ReadonlyArray<() => unknown>,
): T {
  try {
    return finish();
  } catch (error) {
    for (const step of cleanup) {
      try {
        step();
      } catch {
        // Keep cleaning up; the original finish error is what matters.
      }
    }
    throw error;
  }
}
