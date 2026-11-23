
import type { Rect } from "./primitives";

/**
 * Geometry types for Sketch Document.
 *
 * این فایل فقط قرارداد داده هندسی را تعریف می‌کند.
 * هیچ عملیات محاسباتی یا وابستگی به Canvas ندارد.
 */

// ============================================
// ViewBox
// ============================================

/**
 * فضای مختصات داخلی یک مسیر SVG.
 *
 * x و y می‌توانند منفی باشند.
 * width و height باید مثبت باشند.
 *
 * ViewBox لزوماً Bounding Box واقعی مسیر نیست.
 */
export type ViewBox = Rect;

// ============================================
// Fill Rule
// ============================================

/**
 * تعیین نحوه پرشدن نواحی مسیرهای مرکب.
 *
 * evenodd:
 * مناسب مسیرهای دارای حفره، مستقل از جهت زیرمسیرها.
 *
 * nonzero:
 * براساس جهت و تعداد پیچش مسیرها.
 */
export type FillRule = "nonzero" | "evenodd";

// ============================================
// Path Geometry
// ============================================

/**
 * هندسه یک مسیر SVG.
 *
 * d:
 * شامل دستورات مسیر SVG است.
 * می‌تواند چند Subpath داشته باشد.
 *
 * viewBox:
 * فضای مختصات اصلی مسیر را حفظ می‌کند.
 *
 * fillRule:
 * نحوه محاسبه نواحی پرشده را مشخص می‌کند.
 *
 * Transform شیء خارج از این ساختار قرار می‌گیرد.
 */
export interface PathGeometry {
  d: string;
  viewBox: ViewBox;
  fillRule: FillRule;
}

// ============================================
// Validation
// ============================================

/**
 * بررسی اعتبار اولیه ViewBox.
 */
export function isValidViewBox(
  viewBox: ViewBox
): boolean {
  return (
    Number.isFinite(viewBox.x) &&
    Number.isFinite(viewBox.y) &&
    Number.isFinite(viewBox.width) &&
    Number.isFinite(viewBox.height) &&
    viewBox.width > 0 &&
    viewBox.height > 0
  );
}

/**
 * بررسی اولیه ساختار PathGeometry.
 *
 * توجه:
 * این تابع صحت دستورات SVG داخل d را
 * تحلیل یا اعتبارسنجی نحوی نمی‌کند.
 */
export function isValidPathGeometry(
  geometry: PathGeometry
): boolean {
  return (
    typeof geometry.d === "string" &&
    geometry.d.trim().length > 0 &&
    isValidViewBox(geometry.viewBox) &&
    (
      geometry.fillRule === "nonzero" ||
      geometry.fillRule === "evenodd"
    )
  );
}
