import type {
  Point,
  SketchDocument,
  SketchDocumentChange,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type { CreateItemToolDefinition } from "@/modules/dashboard/sketch/registry/ToolRegistry.types";

// Minimum valid width and height in document pixels.
const MIN_DRAW_SIZE = 1;

interface ActiveDraw {
  document: SketchDocument;
  tool: CreateItemToolDefinition;
  startPoint: Point;
  pointerId: number;
  itemId: string;
}

export interface ShapeDrawFinish {
  change: SketchDocumentChange;
  itemId: string;
}

function isValidPoint(point: Point): boolean {
  return Number.isFinite(point.x) && Number.isFinite(point.y);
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

  // The tool owns the creation of its item.
  // The controller only supplies geometry.
  const item = draw.tool.createItem({
    id: draw.itemId,
    center,
    size: { width, height },
  });

  if (item.id !== draw.itemId || item.type !== draw.tool.itemType) {
    return null;
  }

  return item;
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
    ): boolean {
      if (
        active !== null ||
        !isValidPoint(startPoint) ||
        !Number.isInteger(pointerId) ||
        pointerId < 0 ||
        !itemId.trim() ||
        document.items.some((item) => item.id === itemId)
      ) {
        return false;
      }

      active = {
        document,
        tool,
        startPoint: { ...startPoint },
        pointerId,
        itemId,
      };

      return true;
    },

    preview(pointerId: number, currentPoint: Point): SketchDocument | null {
      if (active === null || active.pointerId !== pointerId) {
        return null;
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

      const item = buildDrawnItem(draw, endPoint);

      if (!item) {
        return null;
      }

      return {
        itemId: item.id,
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
