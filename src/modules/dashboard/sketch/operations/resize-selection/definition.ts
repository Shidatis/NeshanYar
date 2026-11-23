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

import {
  getParagraphFrame,
  measureTextLocalBounds,
  normalizeTextFontSize,
  TEXT_MAX_LETTER_SPACING,
  TEXT_MIN_LETTER_SPACING,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";

import type {
  OperationContext,
  OperationDefinition,
} from "@/modules/dashboard/sketch/registry/OperationRegistry.types";
import { getItemEditorRotation } from "@/modules/dashboard/sketch/application/interactions/rotation/rotationAngle";
import { getRenderableSelectionIds } from "@/modules/dashboard/sketch/domain/groups/groupTree";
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

// ============================================
// Artistic text: proportional resize = font size (Stage E-40-F)
// ============================================

/** Relative tolerance under which sx and sy count as one uniform scale. */
const PROPORTIONAL_SCALE_TOLERANCE = 1e-9;

export function isProportionalScale(sx: number, sy: number): boolean {
  return Math.abs(sx - sy) <= PROPORTIONAL_SCALE_TOLERANCE * Math.max(sx, sy);
}

/** Artistic text = a text item without a valid Paragraph frame. */
function isArtisticText(item: SketchItem): item is TextItem {
  return item.type === "text" && getParagraphFrame(item) === null;
}

/**
 * Uniform scale `scale` about `anchor` of ONE Artistic text item, carried by
 * its real fontSize instead of the transform (A = linear part, t =
 * translation, p = anchor):
 *
 *   fontSize' = fontSize x s     (normalizeTextFontSize: 2 decimals)
 *   A'        = A                (rotation / earlier stretch kept, no new scale)
 *   t'        = p + s (t - p) + A (s q - q')
 *
 * q / q' = the point of the old / new LOCAL box (measureTextLocalBounds,
 * real font metrics) at the anchor factors. When the metrics scale linearly
 * q' = s q and the last term vanishes (t' = p + s (t - p)); it absorbs the
 * small non-linear part (whole-px half-leading, ink extents, 0.01 rounding)
 * so the anchored side of the box stays where a geometric scale would put
 * it. Legacy non-zero letterSpacing (document px, not relative to the font)
 * is scaled with the size so the box matches the old geometric scale.
 *
 * Null = this path cannot represent the scale (new size or spacing outside
 * the technical range, nothing measurable): the caller keeps the previous
 * behaviour (world transform), so nothing is silently clamped.
 */
export function scaleArtisticTextItem(
  item: TextItem,
  scale: number,
  anchor: Point,
  anchorFactors: Readonly<{ x: number; y: number }>,
): TextItem | null {
  const fontSize = normalizeTextFontSize(item.fontSize * scale);
  if (fontSize === null) return null;

  let letterSpacing = item.letterSpacing;
  if (Number.isFinite(letterSpacing) && letterSpacing !== 0) {
    letterSpacing = Math.round(letterSpacing * scale * 100) / 100;
    if (
      letterSpacing < TEXT_MIN_LETTER_SPACING ||
      letterSpacing > TEXT_MAX_LETTER_SPACING
    ) {
      return null;
    }
  }

  const resized: TextItem = { ...item, fontSize, letterSpacing };
  const before = measureTextLocalBounds(item);
  const after = measureTextLocalBounds(resized);
  if (!before || !after) return null;

  const q = {
    x: before.x + before.width * anchorFactors.x,
    y: before.y + before.height * anchorFactors.y,
  };
  const next = {
    x: after.x + after.width * anchorFactors.x,
    y: after.y + after.height * anchorFactors.y,
  };
  const rx = scale * q.x - next.x;
  const ry = scale * q.y - next.y;

  const { a, b, c, d, e, f } = item.transform;
  const translateX = anchor.x + scale * (e - anchor.x) + a * rx + c * ry;
  const translateY = anchor.y + scale * (f - anchor.y) + b * rx + d * ry;

  if (!Number.isFinite(translateX) || !Number.isFinite(translateY)) {
    return null;
  }

  return {
    ...resized,
    transform: { a, b, c, d, e: translateX, f: translateY },
  };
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
      return (
        isResizePayload(payload) &&
        getRenderableSelectionIds(context.document.items, context.selectedIds)
          .length > 0
      );
    },

    buildChange: (context: OperationContext, payload?: unknown) => {
      if (context.selectedIds.length === 0 || !isResizePayload(payload)) {
        return null;
      }

      // Expand groups to their renderable descendants.
      const effectiveSelectedIds = getRenderableSelectionIds(
        context.document.items,
        context.selectedIds,
      );

      if (effectiveSelectedIds.length === 0) {
        return null;
      }

      // 1. Shared geometry bounding box.
      const bounds = getSelectionGeometryBounds(
        context.document,
        effectiveSelectedIds,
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
      const anchorName = payload.anchor ?? "center";
      const anchor = getResizeAnchorPoint(bounds, anchorName);

      // 4. One shared world-space transform.
      const worldScale = scaleMatrixAround(anchor, sx, sy);

      const selected = new Set(effectiveSelectedIds);

      // Stage E-40-F: only a truly proportional final scale turns into the
      // font size of Artistic text; everything else keeps the world scale.
      const uniform = isProportionalScale(sx, sy);

      // 5. Transform selected objects (one shared anchor and scale).
      // Do not modify original objects or layer order.
      const updates: SketchItem[] = context.document.items
        .filter((item) => selected.has(item.id))
        .map((item) => {
          const rotationDegrees = getItemEditorRotation(item);

          if (uniform && isArtisticText(item)) {
            const text = scaleArtisticTextItem(
              item,
              sx,
              anchor,
              ANCHOR_FACTORS[anchorName],
            );
            if (text) return { ...text, rotationDegrees };
          }

          return {
            ...item,
            rotationDegrees,
            transform: applyWorldTransform(item.transform, worldScale),
          };
        });

      // 6. One atomic document change.
      return {
        update: updates,
      };
    },
  };
}
