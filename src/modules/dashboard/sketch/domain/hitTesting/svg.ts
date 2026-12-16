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

const paths = new WeakMap<object, Path2D>();
let context: CanvasRenderingContext2D | null;

export function hitTestSvg(item: SvgItem, point: Point, zoom = 1): boolean {
  const { x, y, width, height } = resolveSvgLocalBounds(item);

  if (width <= 0 || height <= 0) return false;

  try {
    const local = transformPoint(invertMatrix(item.transform), point);

    const part = item.importedAppearance?.parts?.[0];
    if (part?.path && typeof Path2D !== "undefined" && typeof document !== "undefined") {
      context ??= document.createElement("canvas").getContext("2d");
      if (context) {
        const p = transformPoint(invertMatrix(part.path.matrix), local);
        let path = paths.get(part.path);
        if (!path) {
          path = new Path2D(part.path.d);
          paths.set(part.path, path);
        }
        if (part.fill && context.isPointInPath(path, p.x, p.y, part.path.rule)) return true;
        if (!part.stroke) return false;
        context.lineWidth = Math.max(part.stroke.width, 6 / zoom) / part.scale;
        context.lineJoin = part.stroke.join;
        context.miterLimit = part.stroke.miterLimit;
        return context.isPointInStroke(path, p.x, p.y);
      }
    }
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
