import type {
  Point,
  Rect,
  SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";

import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";

import { getMarqueeRect } from "./marqueeGeometry";
import { getMarqueeSelectedIds, MarqueeCoverage } from "./marqueeSelection";

const MIN_DRAG_DISTANCE = 4;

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
}

function isValidPoint(point: Point): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}

function hasDragged(start: Point, current: Point): boolean {
  return (
    Math.hypot(current.x - start.x, current.y - start.y) >= MIN_DRAG_DISTANCE
  );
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
    ): boolean {
      if (active || !isValidPoint(point) || hitTestDocument(document, point)) {
        return false;
      }

      active = {
        pointerId,
        start: { ...point },
        document,
        mode: shiftKey ? "add" : "replace",
        coverage: altKey ? "intersect" : "contain",
      };

      return true;
    },

    move(pointerId: number, point: Point): Rect | null {
      if (
        !active ||
        active.pointerId !== pointerId ||
        !isValidPoint(point) ||
        !hasDragged(active.start, point)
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

      if (!isValidPoint(point) || !hasDragged(drag.start, point)) {
        return null;
      }

      const marquee = getMarqueeRect(drag.start, point);

      if (!marquee) {
        return null;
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
