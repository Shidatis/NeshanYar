import type {
  ItemId,
  Matrix2D,
  Point,
  Rect,
  Size,
  SketchDocument,
  SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";

import { transformPoint } from "@/modules/dashboard/sketch/domain/transform/matrix";

/**
 * قرارداد محاسبه Bounding Box واقعی
 * هر نوع Item در فضای سند.
 *
 * هر ماژول Item بعداً پیاده‌سازی خودش
 * را به این قرارداد متصل می‌کند.
 */
export type GeometryBoundsResolver = (item: SketchItem) => Rect;

function assertRect(rect: Rect): void {
  const values = [rect.x, rect.y, rect.width, rect.height];

  if (
    values.some((value) => !Number.isFinite(value)) ||
    rect.width < 0 ||
    rect.height < 0
  ) {
    throw new Error("Invalid bounds");
  }
}

function assertSize(size: Size): void {
  if (
    !Number.isFinite(size.width) ||
    !Number.isFinite(size.height) ||
    size.width <= 0 ||
    size.height <= 0
  ) {
    throw new Error("Invalid geometry size");
  }
}

/**
 * محاسبه محدوده چند نقطه.
 */
export function boundsFromPoints(points: readonly Point[]): Rect {
  if (points.length === 0) {
    throw new Error("Empty points");
  }

  for (const point of points) {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      throw new Error("Invalid point");
    }
  }

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);

  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/**
 * Bounding Box دقیق یک مستطیل
 * پس از اعمال Transform.
 *
 * برای Rectangle و اشیای واقعاً
 * مستطیلی مناسب است.
 */
export function transformedRectangleBounds(
  size: Size,
  transform: Matrix2D,
): Rect {
  assertSize(size);

  const { width, height } = size;

  const corners: Point[] = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];

  return boundsFromPoints(
    corners.map((point) => transformPoint(transform, point)),
  );
}

/**
 * Bounding Box دقیق بیضی کامل
 * تحت تبدیل Affine.
 *
 * بیضی در مستطیل محلی
 * [0,width] × [0,height] قرار دارد.
 */
export function transformedEllipseBounds(
  size: Size,
  transform: Matrix2D,
): Rect {
  assertSize(size);

  const rx = size.width / 2;
  const ry = size.height / 2;

  const center = transformPoint(transform, {
    x: rx,
    y: ry,
  });

  const extentX = Math.hypot(transform.a * rx, transform.c * ry);

  const extentY = Math.hypot(transform.b * rx, transform.d * ry);

  const result: Rect = {
    x: center.x - extentX,
    y: center.y - extentY,
    width: extentX * 2,
    height: extentY * 2,
  };

  assertRect(result);
  return result;
}

/**
 * ترکیب چند Bounding Box.
 *
 * اگر آرایه خالی باشد null برمی‌گرداند.
 */
export function unionBounds(bounds: readonly Rect[]): Rect | null {
  if (bounds.length === 0) {
    return null;
  }

  bounds.forEach(assertRect);

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const rect of bounds) {
    minX = Math.min(minX, rect.x);
    minY = Math.min(minY, rect.y);

    maxX = Math.max(maxX, rect.x + rect.width);

    maxY = Math.max(maxY, rect.y + rect.height);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/**
 * Bounding Box مشترک انتخاب‌ها.
 *
 * Resolver مسئول هندسه واقعی
 * هر نوع Item است.
 *
 * هیچ آیتم ناموجود یا هندسه نامعتبر
 * نباید بی‌صدا نادیده گرفته شود.
 */
export function getSelectionGeometryBounds(
  document: SketchDocument,
  selectedIds: readonly ItemId[],
  resolveBounds: GeometryBoundsResolver,
): Rect | null {
  if (selectedIds.length === 0) {
    return null;
  }

  const selected = new Set(selectedIds);

  const items = document.items.filter((item) => selected.has(item.id));

  const foundIds = new Set(items.map((item) => item.id));

  for (const id of selected) {
    if (!foundIds.has(id)) {
      throw new Error(`Selected item not found: ${id}`);
    }
  }

  const bounds = items.map((item) => {
    const result = resolveBounds(item);
    assertRect(result);
    return result;
  });

  return unionBounds(bounds);
}

/**
 * E-42-B-Fix: axis-aligned bounds of a local rect with ANY origin after the
 * full affine transform (translation, rotation, scale, shear).
 */
export function transformedLocalRectBounds(
  rect: Rect,
  transform: Matrix2D,
): Rect {
  return boundsFromPoints(
    [
      { x: rect.x, y: rect.y },
      { x: rect.x + rect.width, y: rect.y },
      { x: rect.x + rect.width, y: rect.y + rect.height },
      { x: rect.x, y: rect.y + rect.height },
    ].map((point) => transformPoint(transform, point)),
  );
}

