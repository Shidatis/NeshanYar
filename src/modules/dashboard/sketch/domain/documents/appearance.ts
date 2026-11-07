/**
 * Sketch Document — Appearance
 *
 * قرارداد داده‌های ظاهری اشیا.
 *
 * مستقل از React، Zustand، SVG Renderer
 * و موتور هندسی.
 */

// ============================================
// Paint
// ============================================

/**
 * فعلاً رنگ CSS یا "none".
 *
 * در آینده می‌توانیم بدون تغییر منطق
 * هندسی، مدل Paint را برای Gradient و
 * Pattern توسعه دهیم.
 */
export type Fill = string | null;

// ============================================
// Stroke Types
// ============================================

export type StrokeJoin = "miter" | "round" | "bevel";

export type StrokePosition = "inside" | "outside" | "center";

export type StrokeMode = "normal" | "hairline";

// ============================================
// Stroke
// ============================================

export interface Stroke {
  /**
   * رنگ Stroke.
   * نبود Stroke با null نمایش داده می‌شود.
   */
  color: string;

  /**
   * عرض حاشیه برحسب px.
   */
  width: number;

  /**
   * نحوه اتصال گوشه‌ها.
   */
  join: StrokeJoin;

  /**
   * محدودیت اتصال Miter.
   */
  miterLimit: number;

  /**
   * موقعیت Stroke نسبت به مسیر.
   */
  position: StrokePosition;

  /**
   * آیا ضخامت Stroke همراه شیء
   * تغییر مقیاس پیدا کند؟
   */
  scaleWithObject: boolean;
  mode: StrokeMode;
}

// ============================================
// Appearance
// ============================================

export interface Appearance {
  /**
   * رنگ داخلی.
   *
   * "none" یعنی بدون Fill.
   */
  fill: Fill;

  /**
   * null یعنی بدون Stroke.
   */
  stroke: Stroke | null;
}

// ============================================
// Validation
// ============================================

export function isValidStroke(stroke: Stroke): boolean {
  return (
    typeof stroke.color === "string" &&
    stroke.color.trim().length > 0 &&
    stroke.color.trim().toLowerCase() !== "none" &&
    Number.isFinite(stroke.width) &&
    stroke.width > 0 &&
    (stroke.join === "miter" ||
      stroke.join === "round" ||
      stroke.join === "bevel") &&
    Number.isFinite(stroke.miterLimit) &&
    stroke.miterLimit >= 1 &&
    (stroke.position === "inside" ||
      stroke.position === "outside" ||
      stroke.position === "center") &&
    typeof stroke.scaleWithObject === "boolean"
  );
}

export function isValidAppearance(appearance: Appearance): boolean {
  return (
    (appearance.fill === null ||
      (typeof appearance.fill === "string" &&
        appearance.fill.trim().length > 0)) &&
    (appearance.stroke === null || isValidStroke(appearance.stroke))
  );
}
