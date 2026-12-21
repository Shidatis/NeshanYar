import {
  getItemEditorRotation,
} from "@/modules/dashboard/sketch/application/interactions/rotation/rotationAngle";
import {
  isProportionalScale,
  scaleArtisticTextItem,
} from "@/modules/dashboard/sketch/operations/resize-selection/definition";
import {
  applyWorldTransform,
  scaleMatrixAround,
} from "@/modules/dashboard/sketch/domain/transform/matrix";
import {
  getParagraphFrame,
  getTextLineAdvance,
  measureTextLocalBounds,
  normalizeTextFontSize,
  type TextItem,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";
import type { Rect } from "@/modules/dashboard/sketch/domain/documents";

/** Match SketchTextEditor empty artistic box. */
const TEXT_EDIT_CARET_ROOM_EM = 0.15;
const TEXT_EDIT_CARET_ROOM_MIN = 2;
const TEXT_EDIT_EMPTY_WIDTH_EM = 0.5;

/**
 * Local box used for W / H while editing: measured ink, Paragraph frame, or
 * the empty Artistic draft box (same sizing as the textarea).
 */
export function resolveTextDimensionBounds(item: TextItem): Rect | null {
  const measured = measureTextLocalBounds(item);
  if (measured) return measured;

  const frame = getParagraphFrame(item);
  if (frame) return { x: 0, y: 0, width: frame.width, height: frame.height };

  const caretRoom = Math.max(
    TEXT_EDIT_CARET_ROOM_MIN,
    item.fontSize * TEXT_EDIT_CARET_ROOM_EM,
  );
  const width = item.fontSize * TEXT_EDIT_EMPTY_WIDTH_EM + caretRoom;
  const height = getTextLineAdvance(item.fontSize);
  if (!(width > 0 && height > 0)) return null;
  return { x: 0, y: 0, width, height };
}

/** World-space width / height of a text item (document units). */
export function getTextWorldSize(item: TextItem): {
  width: number;
  height: number;
} | null {
  const local = resolveTextDimensionBounds(item);
  if (!local) return null;
  const { a, b, c, d } = item.transform;
  const width = local.width * Math.hypot(a, b);
  const height = local.height * Math.hypot(c, d);
  if (!(width > 0 && height > 0)) return null;
  return { width, height };
}

/**
 * Resize one text item to a new world width or height (center-anchored),
 * same rules as canvas resize: proportional Artistic → fontSize; otherwise
 * world transform scale.
 */
export function resizeTextItemByProperty(
  item: TextItem,
  property: "width" | "height",
  targetWorldSize: number,
  lockAspectRatio: boolean,
): TextItem | null {
  if (!(targetWorldSize > 0) || !Number.isFinite(targetWorldSize)) return null;

  const local = resolveTextDimensionBounds(item);
  const current = getTextWorldSize(item);
  if (!local || !current) return null;

  let nextWidth = current.width;
  let nextHeight = current.height;
  if (property === "width") {
    nextWidth = targetWorldSize;
    if (lockAspectRatio) {
      nextHeight = current.height * (targetWorldSize / current.width);
    }
  } else {
    nextHeight = targetWorldSize;
    if (lockAspectRatio) {
      nextWidth = current.width * (targetWorldSize / current.height);
    }
  }

  const sx = nextWidth / current.width;
  const sy = nextHeight / current.height;
  if (!Number.isFinite(sx) || !Number.isFinite(sy) || sx <= 0 || sy <= 0) {
    return null;
  }
  if (Math.abs(sx - 1) < 1e-12 && Math.abs(sy - 1) < 1e-12) return null;

  const localCenter = {
    x: local.x + local.width / 2,
    y: local.y + local.height / 2,
  };
  const { a, b, c, d, e, f } = item.transform;
  const center = {
    x: a * localCenter.x + c * localCenter.y + e,
    y: b * localCenter.x + d * localCenter.y + f,
  };
  const rotationDegrees = getItemEditorRotation(item);
  const uniform = isProportionalScale(sx, sy);
  const artistic = getParagraphFrame(item) === null;

  if (uniform && artistic) {
    // Empty draft has no measurable ink; scale fontSize directly.
    if (item.text.trim().length === 0) {
      const fontSize = normalizeTextFontSize(item.fontSize * sx);
      if (fontSize === null) return null;
      return { ...item, fontSize, rotationDegrees };
    }
    const text = scaleArtisticTextItem(item, sx, center, { x: 0.5, y: 0.5 });
    return text ? { ...text, rotationDegrees } : null;
  }

  return {
    ...item,
    rotationDegrees,
    transform: applyWorldTransform(
      item.transform,
      scaleMatrixAround(center, sx, sy),
    ),
  };
}
