/**
 * Gesture ownership for one Sketch canvas (Stage 39-B-1).
 *
 * Decides which controller owns the active pointer gesture. It does not run
 * controller logic itself: `begin` executes only the injected `start`
 * callback, and `release`/`cancel` never call finish/cancel on controllers.
 * No React, DOM, stores, geometry or global state; every call to
 * `createGestureOwnership()` returns an independent instance.
 */

export type CanvasGestureKind =
  | "pan"
  | "move"
  | "resize"
  | "rotate"
  | "marquee"
  | "draw";

export interface ActiveCanvasGesture {
  kind: CanvasGestureKind;
  pointerId: number;
}

export interface GestureOwnership {
  begin(
    kind: CanvasGestureKind,
    pointerId: number,
    start: () => boolean,
  ): boolean;

  isOwner(kind: CanvasGestureKind, pointerId: number): boolean;

  getActive(): Readonly<ActiveCanvasGesture> | null;

  release(kind: CanvasGestureKind, pointerId: number): boolean;

  cancel(pointerId?: number): ActiveCanvasGesture | null;
}

const GESTURE_KINDS: readonly CanvasGestureKind[] = [
  "pan",
  "move",
  "resize",
  "rotate",
  "marquee",
  "draw",
];

export function isCanvasGestureKind(value: unknown): value is CanvasGestureKind {
  return (
    typeof value === "string" &&
    (GESTURE_KINDS as readonly string[]).includes(value)
  );
}

/**
 * Valid pointer id: a non-negative safe integer (0 included).
 * PointerEvent.pointerId is an integer; browsers use non-negative ids
 * (mouse is commonly 0 or 1). NaN, Infinity, fractions, negatives, unsafe
 * integers and non-number values are rejected.
 */
export function isValidPointerId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function createGestureOwnership(): GestureOwnership {
  let active: ActiveCanvasGesture | null = null;
  // Reservation while `start` runs; never published as an owner.
  let starting = false;

  const matches = (kind: unknown, pointerId: unknown): boolean =>
    active !== null &&
    isCanvasGestureKind(kind) &&
    isValidPointerId(pointerId) &&
    active.kind === kind &&
    active.pointerId === pointerId;

  return {
    begin(kind, pointerId, start) {
      if (!isCanvasGestureKind(kind) || !isValidPointerId(pointerId)) {
        return false;
      }
      if (typeof start !== "function") return false;
      // Rejected while a gesture is active or a start is in progress
      // (re-entrant begin from inside `start`).
      if (active !== null || starting) return false;

      starting = true;
      let started = false;
      try {
        // Only a strict `true` grants ownership. An exception propagates to
        // the caller, but `finally` always clears the reservation.
        started = start() === true;
      } finally {
        starting = false;
      }

      if (started) {
        active = { kind, pointerId };
      }
      return started;
    },

    isOwner(kind, pointerId) {
      return matches(kind, pointerId);
    },

    getActive() {
      // Frozen copy: mutating the result cannot change internal state.
      return active ? Object.freeze({ ...active }) : null;
    },

    release(kind, pointerId) {
      if (!matches(kind, pointerId)) return false;
      active = null;
      return true;
    },

    cancel(pointerId) {
      if (pointerId !== undefined && !isValidPointerId(pointerId)) return null;
      if (active === null) return null;
      if (pointerId !== undefined && active.pointerId !== pointerId) {
        return null;
      }

      const cancelled: ActiveCanvasGesture = { ...active };
      active = null;
      return cancelled;
    },
  };
}
