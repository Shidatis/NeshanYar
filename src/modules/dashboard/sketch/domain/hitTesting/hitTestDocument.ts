import type {
  Point,
  SketchDocument,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { hitTestRectangle } from "@/modules/dashboard/sketch/domain/hitTesting/rectangle";
import { hitTestEllipse } from "@/modules/dashboard/sketch/domain/hitTesting/ellipse";
import { hitTestPolygon } from "@/modules/dashboard/sketch/domain/hitTesting/polygon";
import { hitTestStar } from "@/modules/dashboard/sketch/domain/hitTesting/star";
import { hitTestText } from "@/modules/dashboard/sketch/domain/hitTesting/text";

/**
 * تشخیص برخورد با یک آیتم.
 *
 * هندسه واقعی آیتم بررسی می‌شود.
 * نه صرفاً Bounding Box آن.
 */
export function hitTestItem(item: SketchItem, point: Point): boolean {
  if (!item.visible) {
    return false;
  }

  switch (item.type) {
    case "rectangle":
      return hitTestRectangle(item, point);

    case "ellipse":
      return hitTestEllipse(item, point);

    case "polygon":
      return hitTestPolygon(item, point);

    case "star":
      return hitTestStar(item, point);

    // Stage 40-B: Artistic text uses its measured box.
    case "text":
      return hitTestText(item, point);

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
): SketchItem | null {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    return null;
  }

  // Reverse traversal: topmost layer first.
  for (let index = document.items.length - 1; index >= 0; index--) {
    const item = document.items[index];

    if (hitTestItem(item, point)) {
      return item;
    }
  }

  return null;
}
