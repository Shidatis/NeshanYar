import type {
  Point,
  Rect,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";

import { getMarqueeRect } from "./marqueeGeometry";
import { getMarqueeSelectedIds, MarqueeCoverage } from "./marqueeSelection";

// Default threshold in document units (pre-40-B). The canvas now passes a
// zoom-independent value (4 CSS px converted to document units).
const MIN_DRAG_DISTANCE = 4;

export interface MarqueeStartOptions {
  /** Pointer travel (document units) at which the press becomes a drag. */
  dragThreshold?: number;
  zoom?: number;
}

export type MarqueeSelectionMode = "replace" | "add";

export interface MarqueeSelectionResult {
  ids: string[];
  mode: MarqueeSelectionMode;
}

interface ActiveMarquee {
  pointerId: number;
  start: Point;
  document: SketchDocument;
  mode: MarqueeSelectionMode;
  coverage: MarqueeCoverage;
  dragThreshold: number;
  /** Sticky: once the threshold is crossed the gesture stays a drag. */
  dragged: boolean;
}

function isValidPoint(point: Point): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}

function hasDragged(
  start: Point,
  current: Point,
  threshold: number = MIN_DRAG_DISTANCE,
): boolean {
  const distance = Math.hypot(current.x - start.x, current.y - start.y);
  return distance > 0 && distance >= threshold;
}

function markDragged(drag: ActiveMarquee, point: Point): boolean {
  if (
    !drag.dragged &&
    isValidPoint(point) &&
    hasDragged(drag.start, point, drag.dragThreshold)
  ) {
    drag.dragged = true;
  }

  return drag.dragged;
}

export function createMarqueePointerController() {
  let active: ActiveMarquee | null = null;

  return {
    start(
      document: SketchDocument,
      point: Point,
      pointerId: number,
      shiftKey = false,
      altKey = false,
      options: MarqueeStartOptions = {},
    ): boolean {
      const dragThreshold = options.dragThreshold ?? MIN_DRAG_DISTANCE;
      const zoom = options.zoom ?? 1;
      if (
        active ||
        !isValidPoint(point) ||
        !Number.isFinite(dragThreshold) ||
        dragThreshold < 0 ||
        hitTestDocument(document, point, zoom)
      ) {
        return false;
      }

      active = {
        pointerId,
        start: { ...point },
        document,
        mode: shiftKey ? "add" : "replace",
        coverage: altKey ? "intersect" : "contain",
        dragThreshold,
        dragged: false,
      };

      return true;
    },

    move(pointerId: number, point: Point): Rect | null {
      if (
        !active ||
        active.pointerId !== pointerId ||
        !isValidPoint(point) ||
        !markDragged(active, point)
      ) {
        return null;
      }

      return getMarqueeRect(active.start, point);
    },

    finish(pointerId: number, point: Point): MarqueeSelectionResult | null {
      if (!active || active.pointerId !== pointerId) {
        return null;
      }

      const drag = active;
      active = null;

      if (!isValidPoint(point) || !markDragged(drag, point)) {
        // Click (never crossed the threshold).
        return null;
      }

      const marquee = getMarqueeRect(drag.start, point);

      if (!marquee) {
        // Dragged, then returned to (almost) the start: a zero-area marquee
        // selects nothing, but it is still a drag, not a click.
        return { ids: [], mode: drag.mode };
      }

      return {
        ids: getMarqueeSelectedIds(drag.document, marquee, drag.coverage),
        mode: drag.mode,
      };
    },

    cancel(pointerId?: number): boolean {
      if (
        !active ||
        (pointerId !== undefined && active.pointerId !== pointerId)
      ) {
        return false;
      }

      active = null;
      return true;
    },

    isActive(): boolean {
      return active !== null;
    },
  };
}
