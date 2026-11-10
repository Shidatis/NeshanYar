import type {
  Point,
  Size,
  SketchDocument,
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type { CreateItemToolDefinition } from "@/modules/dashboard/sketch/registry/ToolRegistry.types";

// Minimum valid width and height in document pixels.
const MIN_DRAW_SIZE = 1;

/**
 * Stage 40-B click/drag options for one draw session.
 *
 * - `dragThreshold`: pointer travel (document units) at which the press
 *   becomes a drag. The canvas passes 4 CSS px converted with the current
 *   zoom, so the threshold is zoom independent. Once exceeded it stays a drag
 *   for the rest of the gesture (returning to the start point is still a drag).
 * - `clickSize`: document-space size of the default shape created by a click
 *   (pointer released before the threshold). Without it a click creates
 *   nothing (pre-40-B behaviour).
 */
export interface ShapeDrawStartOptions {
  dragThreshold?: number;
  clickSize?: Size | null;
}

interface ActiveDraw {
  document: SketchDocument;
  tool: CreateItemToolDefinition;
  startPoint: Point;
  pointerId: number;
  itemId: string;
  dragThreshold: number;
  clickSize: Size | null;
  /** Sticky: true once the pointer travelled `dragThreshold`. */
  dragged: boolean;
}

export interface ShapeDrawFinish {
  change: SketchDocumentChange;
  itemId: string;
  /** "click" = default-size shape at the press point; "drag" = drag bounds. */
  kind: "click" | "drag";
}

function isValidPoint(point: Point): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y);
}

function isValidSize(size: Size | null | undefined): size is Size {
  return (
    !!size &&
    Number.isFinite(size.width) &&
    Number.isFinite(size.height) &&
    size.width > 0 &&
    size.height > 0
  );
}

function hasReachedThreshold(draw: ActiveDraw, point: Point): boolean {
  const distance = Math.hypot(
    point.x - draw.startPoint.x,
    point.y - draw.startPoint.y,
  );

  return distance > 0 && distance >= draw.dragThreshold;
}

function createToolItem(
  draw: ActiveDraw,
  center: Point,
  size: Size,
): SketchItem | null {
  // The tool owns the creation of its item.
  // The controller only supplies geometry.
  const item = draw.tool.createItem({
    id: draw.itemId,
    center,
    size,
  });

  if (item.id !== draw.itemId || item.type !== draw.tool.itemType) {
    return null;
  }

  return item;
}

function buildDrawnItem(draw: ActiveDraw, endPoint: Point): SketchItem | null {
  if (!isValidPoint(endPoint)) {
    return null;
  }

  const { startPoint } = draw;

  const left = Math.min(startPoint.x, endPoint.x);
  const top = Math.min(startPoint.y, endPoint.y);

  const width = Math.abs(endPoint.x - startPoint.x);

  const height = Math.abs(endPoint.y - startPoint.y);

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < MIN_DRAW_SIZE ||
    height < MIN_DRAW_SIZE
  ) {
    return null;
  }

  const center = {
    x: left + width / 2,
    y: top + height / 2,
  };

  if (!isValidPoint(center)) {
    return null;
  }

  return createToolItem(draw, center, { width, height });
}

/**
 * DesignNext contract (designs-shapes.js addShapeItem + placementAtCanvasCenter):
 * the default-size box is CENTERED on its placement point. Sketch places it on
 * the click point instead of the viewport centre (no stagger).
 */
function buildClickItem(draw: ActiveDraw): SketchItem | null {
  if (!isValidSize(draw.clickSize)) {
    return null;
  }

  return createToolItem(draw, { ...draw.startPoint }, { ...draw.clickSize });
}

export function createShapeDrawPointerController() {
  let active: ActiveDraw | null = null;

  return {
    start(
      document: SketchDocument,
      tool: CreateItemToolDefinition,
      startPoint: Point,
      pointerId: number,
      itemId: string,
      options: ShapeDrawStartOptions = {},
    ): boolean {
      const dragThreshold = options.dragThreshold ?? 0;

      if (
        active !== null ||
        !isValidPoint(startPoint) ||
        !Number.isInteger(pointerId) ||
        pointerId < 0 ||
        !itemId.trim() ||
        document.items.some((item) => item.id === itemId) ||
        !Number.isFinite(dragThreshold) ||
        dragThreshold < 0
      ) {
        return false;
      }

      active = {
        document,
        tool,
        startPoint: { ...startPoint },
        pointerId,
        itemId,
        dragThreshold,
        clickSize: isValidSize(options.clickSize)
          ? { ...options.clickSize }
          : null,
        dragged: false,
      };

      return true;
    },

    preview(pointerId: number, currentPoint: Point): SketchDocument | null {
      if (active === null || active.pointerId !== pointerId) {
        return null;
      }

      if (
        !active.dragged &&
        isValidPoint(currentPoint) &&
        hasReachedThreshold(active, currentPoint)
      ) {
        active.dragged = true;
      }

      // Below the click/drag threshold nothing is previewed.
      if (!active.dragged) {
        return active.document;
      }

      const item = buildDrawnItem(active, currentPoint);

      if (!item) {
        return active.document;
      }

      // Preview is a derived document.
      // No changes are committed to History.
      return {
        ...active.document,
        items: [...active.document.items, item],
      };
    },

    finish(pointerId: number, endPoint: Point): ShapeDrawFinish | null {
      if (active === null || active.pointerId !== pointerId) {
        return null;
      }

      const draw = active;

      // Consume the pointer session exactly once.
      active = null;

      const dragged =
        draw.dragged ||
        (isValidPoint(endPoint) && hasReachedThreshold(draw, endPoint));

      const item = dragged
        ? buildDrawnItem(draw, endPoint)
        : buildClickItem(draw);

      if (!item) {
        return null;
      }

      return {
        itemId: item.id,
        kind: dragged ? "drag" : "click",
        change: {
          add: [{ item }],
        },
      };
    },

    cancel(pointerId?: number): boolean {
      if (
        active === null ||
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
