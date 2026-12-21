import type {
  Point,
  SketchDocument,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { hitTestRectangle } from "@/modules/dashboard/sketch/domain/hitTesting/rectangle";
import { hitTestEllipse } from "@/modules/dashboard/sketch/domain/hitTesting/ellipse";
import { hitTestPolygon } from "@/modules/dashboard/sketch/domain/hitTesting/polygon";
import { hitTestStar } from "@/modules/dashboard/sketch/domain/hitTesting/star";
import {
  hitTestText,
  hitTestTextOutsideStroke,
} from "@/modules/dashboard/sketch/domain/hitTesting/text";
import { hitTestOutsideStroke } from "@/modules/dashboard/sketch/domain/hitTesting/stroke";
import { hitTestSvg } from "@/modules/dashboard/sketch/domain/hitTesting/svg";
import { createItemVisibilityResolver } from "../groups/groupTree";
/**
 * تشخیص برخورد با یک آیتم.
 *
 * هندسه واقعی آیتم بررسی می‌شود.
 * نه صرفاً Bounding Box آن.
 */
export function hitTestItem(item: SketchItem, point: Point, zoom = 1): boolean {
  if (!item.visible) {
    return false;
  }

  switch (item.type) {
    case "rectangle":
      return (
        hitTestRectangle(item, point) || hitTestOutsideStroke(item, point, zoom)
      );

    case "ellipse":
      return (
        hitTestEllipse(item, point) || hitTestOutsideStroke(item, point, zoom)
      );

    case "polygon":
      return (
        hitTestPolygon(item, point) || hitTestOutsideStroke(item, point, zoom)
      );

    case "star":
      return (
        hitTestStar(item, point) || hitTestOutsideStroke(item, point, zoom)
      );
    // Stage 40-B: Artistic text uses its measured box.
    case "text":
      return (
        hitTestText(item, point) || hitTestTextOutsideStroke(item, point, zoom)
      );

    case "svg":
      return hitTestSvg(item, point, zoom);
    // Geometry for this type is not ready yet.
    case "path":
      return false;
    default:
      return false;
  }
}

/**
 * Find the topmost item under a document-space point.
 *
 * Layer order:
 * - First item  = bottom layer
 * - Last item   = top layer
 *
 * Does not mutate the document.
 */
export function hitTestDocument(
  document: SketchDocument,
  point: Point,
  zoom = 1,
): SketchItem | null {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    return null;
  }

  // Reverse traversal: topmost layer first.
  const visible = createItemVisibilityResolver(document.items);
  for (let index = document.items.length - 1; index >= 0; index--) {
    const item = document.items[index];

    if (hitTestItem(item, point, zoom) && visible(item.id)) {
      return item;
    }
  }

  return null;
}
