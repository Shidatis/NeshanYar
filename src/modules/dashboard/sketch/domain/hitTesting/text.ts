import type {
  Point,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  invertMatrix,
  transformPoint,
} from "@/modules/dashboard/sketch/domain/transform/matrix";
import {
  measureTextLocalBounds,
  type TextLineMeasurer,
} from "@/modules/dashboard/sketch/domain/text/textMetrics";

type TextItem = Extract<SketchItem, { type: "text" }>;

/**
 * Stage 40-B: hit test of an Artistic text item against its MEASURED local
 * box (same box as geometry bounds / selection overlay). Rotation and scale
 * come from item.transform (inverse-transformed point). Empty text never hits.
 */
export function hitTestText(
  item: TextItem,
  point: Point,
  measure?: TextLineMeasurer,
): boolean {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    return false;
  }

  const local = measureTextLocalBounds(item, measure);

  if (!local) {
    return false;
  }

  let localPoint: Point;

  try {
    localPoint = transformPoint(invertMatrix(item.transform), point);
  } catch {
    return false;
  }

  return (
    localPoint.x >= local.x &&
    localPoint.x <= local.x + local.width &&
    localPoint.y >= local.y &&
    localPoint.y <= local.y + local.height
  );
}
