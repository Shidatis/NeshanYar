import type {
  Point,
  Rect,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  getSelectionGeometryBounds,
  scaleMatrixAround,
  applyWorldTransform,
  type GeometryBoundsResolver,
} from "@/modules/dashboard/sketch/domain/transform";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";
import { getItemEditorRotation } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationAngle";

// ============================================
// Types
// ============================================

export type ResizeAnchor =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type ResizeCornerHandle =
  "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface ResizeSelectionPayload {
  /**
   * Target size in internal document units (px).
   * Convert mm/cm/inch before calling the operation.
   */
  targetWidth: number;
  targetHeight: number;

  /**
   * Fixed reference point during resizing.
   * Defaults to center.
   */
  anchor?: ResizeAnchor;
}

// ============================================
// Anchor configuration
// ============================================

const ANCHOR_FACTORS: Record<
  ResizeAnchor,
  Readonly<{ x: number; y: number }>
> = {
  "top-left": { x: 0, y: 0 },
  "top-center": { x: 0.5, y: 0 },
  "top-right": { x: 1, y: 0 },

  "middle-left": { x: 0, y: 0.5 },
  center: { x: 0.5, y: 0.5 },
  "middle-right": { x: 1, y: 0.5 },

  "bottom-left": { x: 0, y: 1 },
  "bottom-center": { x: 0.5, y: 1 },
  "bottom-right": { x: 1, y: 1 },
};

const OPPOSITE_CORNER: Record<ResizeCornerHandle, ResizeAnchor> = {
  "top-left": "bottom-right",
  "top-right": "bottom-left",
  "bottom-left": "top-right",
  "bottom-right": "top-left",
};

// ============================================
// Anchor helpers
// ============================================

export function getAnchorForDraggedCorner(
  handle: ResizeCornerHandle,
  fromCenter = false,
): ResizeAnchor {
  if (!Object.hasOwn(OPPOSITE_CORNER, handle)) {
    throw new Error("Invalid resize handle");
  }

  if (fromCenter) {
    return "center";
  }

  return OPPOSITE_CORNER[handle];
}

export function getResizeAnchorPoint(
  bounds: Rect,
  anchor: ResizeAnchor,
): Point {
  const factors = ANCHOR_FACTORS[anchor];

  if (!factors) {
    throw new Error("Invalid resize anchor");
  }

  if (
    !Number.isFinite(bounds.x) ||
    !Number.isFinite(bounds.y) ||
    !Number.isFinite(bounds.width) ||
    !Number.isFinite(bounds.height) ||
    bounds.width < 0 ||
    bounds.height < 0
  ) {
    throw new Error("Invalid resize bounds");
  }

  return {
    x: bounds.x + bounds.width * factors.x,
    y: bounds.y + bounds.height * factors.y,
  };
}

// ============================================
// Validation
// ============================================

function isResizeAnchor(value: unknown): value is ResizeAnchor {
  return typeof value === "string" && Object.hasOwn(ANCHOR_FACTORS, value);
}

function isResizePayload(value: unknown): value is ResizeSelectionPayload {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const payload = value as Record<string, unknown>;

  if (
    typeof payload.targetWidth !== "number" ||
    typeof payload.targetHeight !== "number" ||
    !Number.isFinite(payload.targetWidth) ||
    !Number.isFinite(payload.targetHeight) ||
    payload.targetWidth <= 0 ||
    payload.targetHeight <= 0
  ) {
    return false;
  }

  return payload.anchor === undefined || isResizeAnchor(payload.anchor);
}

// ============================================
// Resize Operation
// ============================================

export function createResizeSelectionOperation(
  resolveBounds: GeometryBoundsResolver,
): OperationDefinition {
  return {
    id: "resize-selection",
    label: "تغییر اندازه انتخاب",

    canExecute: (context: OperationContext, payload?: unknown) => {
      return context.selectedIds.length > 0 && isResizePayload(payload);
    },

    buildChange: (context: OperationContext, payload?: unknown) => {
      if (context.selectedIds.length === 0 || !isResizePayload(payload)) {
        return null;
      }

      // 1. Shared geometry bounding box.
      const bounds = getSelectionGeometryBounds(
        context.document,
        context.selectedIds,
        resolveBounds,
      );

      if (!bounds) {
        return null;
      }

      if (bounds.width <= 0 || bounds.height <= 0) {
        throw new Error("Cannot resize zero-size selection bounds");
      }

      // 2. Non-uniform scale factors.
      const sx = payload.targetWidth / bounds.width;

      const sy = payload.targetHeight / bounds.height;

      if (!Number.isFinite(sx) || !Number.isFinite(sy) || sx <= 0 || sy <= 0) {
        throw new Error("Invalid resize scale");
      }

      // Do not create a history entry for a no-op.
      if (Math.abs(sx - 1) < 1e-12 && Math.abs(sy - 1) < 1e-12) {
        return null;
      }

      // 3. Fixed anchor in document coordinates.
      const anchor = getResizeAnchorPoint(bounds, payload.anchor ?? "center");

      // 4. One shared world-space transform.
      const worldScale = scaleMatrixAround(anchor, sx, sy);

      const selected = new Set(context.selectedIds);

      // 5. Transform selected objects.
      // Do not modify original objects or layer order.
      const updates: SketchItem[] = context.document.items
        .filter((item) => selected.has(item.id))
        .map((item) => ({
          ...item,
          rotationDegrees: getItemEditorRotation(item),
          transform: applyWorldTransform(item.transform, worldScale),
        }));

      // 6. One atomic document change.
      return {
        update: updates,
      };
    },
  };
}
