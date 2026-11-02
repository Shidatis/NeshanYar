import type {
  Point,
  PolygonItem,
  StarItem,
} from "@/modules/dashboard/sketch/domain/documents";

import type { ParametricVertexProviders } from "@/modules/dashboard/sketch/domain/transform/shapeBoundsResolver";

import {
  DESIGNNEXT_START_ANGLE,
  fittedRegularPolygonVertices,
} from "./fittedPolygon";

/**
 * Sketch Shapes — Polygon / Star vertex generators
 *
 * رأس‌ها در فضای محلی Item تولید می‌شوند: AABB = [0,size.width] × [0,size.height]،
 * همان قرارداد Rectangle و Ellipse. item.transform اعمال نمی‌شود؛
 * Bounds و رندر آن را روی همین رأس‌ها اعمال می‌کنند.
 *
 * داده ورودی تغییر نمی‌کند؛ خروجی Freeze شده است.
 */

function assertSize(item: { size: { width: number; height: number } }): void {
  if (!item || !item.size) {
    throw new Error("Invalid geometry size");
  }
}

/**
 * مثلث (sides = 3)، پنج‌ضلعی (sides = 5) و در حالت کلی چندضلعی منتظم Fit‌شده.
 *
 * DesignNext: triangle → polygonPathDFitted(w, h, 3, -π/2, 0)
 *             pentagon → polygonPathDFitted(w, h, 5, -π/2, 0)
 */
export function getPolygonVertices(item: PolygonItem): readonly Point[] {
  if (!item || item.type !== "polygon") {
    throw new Error("Expected polygon item");
  }

  assertSize(item);

  if (!Number.isInteger(item.sides) || item.sides < 3) {
    throw new Error("Polygon must have at least 3 sides");
  }

  return fittedRegularPolygonVertices(
    item.size.width,
    item.size.height,
    item.sides,
    DESIGNNEXT_START_ANGLE,
    0,
  );
}

/**
 * ستاره با item.points رأس بیرونی و item.points رأس داخلی.
 *
 * DesignNext: star → polygonPathDFitted(w, h, 5, -π/2, 0.382)
 * اینجا innerRatio از خود Item خوانده می‌شود (پیش‌فرض فعلی Sketch: 0.5).
 *
 * innerRatio نسبت شعاع داخلی به بیرونی روی دایره واحد، قبل از Fit است؛
 * بعد از Fit غیر یکنواخت این نسبت در X و Y جداگانه کشیده می‌شود.
 */
export function getStarVertices(item: StarItem): readonly Point[] {
  if (!item || item.type !== "star") {
    throw new Error("Expected star item");
  }

  assertSize(item);

  if (!Number.isInteger(item.points) || item.points < 3) {
    throw new Error("Star must have at least 3 points");
  }

  if (
    typeof item.innerRatio !== "number" ||
    !Number.isFinite(item.innerRatio) ||
    item.innerRatio <= 0 ||
    item.innerRatio >= 1
  ) {
    throw new Error("Star innerRatio must be between 0 and 1");
  }

  return fittedRegularPolygonVertices(
    item.size.width,
    item.size.height,
    item.points,
    DESIGNNEXT_START_ANGLE,
    item.innerRatio,
  );
}

/**
 * Providerهای آماده برای createShapeBoundsResolver.
 *
 * فقط اتصال لایه Domain است؛ به Canvas یا Toolbar وصل نیست.
 */
export const parametricVertexProviders: ParametricVertexProviders =
  Object.freeze({
    polygon: getPolygonVertices,
    star: getStarVertices,
  });
