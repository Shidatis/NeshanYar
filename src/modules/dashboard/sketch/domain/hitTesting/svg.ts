import type {
  Point,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import {
  invertMatrix,
  transformPoint,
} from "@/modules/dashboard/sketch/domain/transform/matrix";
import { resolveSvgLocalBounds } from "@/modules/dashboard/sketch/domain/transform/svgBounds";

type SvgItem = Extract<SketchItem, { type: "svg" }>;

export function hitTestSvg(item: SvgItem, point: Point): boolean {
  const { x, y, width, height } = resolveSvgLocalBounds(item);

  if (width <= 0 || height <= 0) return false;

  try {
    const local = transformPoint(invertMatrix(item.transform), point);

    return (
      local.x >= x &&
      local.x <= x + width &&
      local.y >= y &&
      local.y <= y + height
    );
  } catch {
    return false;
  }
}
