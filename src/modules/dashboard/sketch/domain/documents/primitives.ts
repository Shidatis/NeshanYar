/**
 * Sketch Document — Primitives
 *
 * قراردادهای بنیادی سند و هندسه.
 *
 * این فایل نباید به React، Zustand، DOM
 * یا هیچ کتابخانه هندسی وابسته باشد.
 */

// ============================================
// Identifiers
// ============================================

export type DocumentId = string;

export type ItemId = string;

export type AssetId = string;

// ============================================
// Units
// ============================================

/**
 * واحد داخلی موتور Sketch
 */
export const DOCUMENT_UNIT = "px" as const;

export type DocumentUnit = typeof DOCUMENT_UNIT;

/**
 * واحدهای قابل انتخاب توسط کاربر
 */
export type DisplayUnit = "mm" | "cm" | "inch";

export const PX_PER_INCH = 96;

export const MM_PER_INCH = 25.4;

export const INCH_PER_INCH = 1;
/**
 * تبدیل واحد نمایشی به واحد داخلی سند.
 */
export function toDocumentUnit(value: number, unit: DisplayUnit): number {
  switch (unit) {
    case "mm":
      return value * (PX_PER_INCH / MM_PER_INCH);

    case "cm":
      return value * (PX_PER_INCH / (MM_PER_INCH / 10));

    case "inch":
      return value * (PX_PER_INCH / INCH_PER_INCH);
  }
}

/**
 * تبدیل واحد داخلی سند به واحد نمایشی.
 */
export function fromDocumentUnit(value: number, unit: DisplayUnit): number {
  switch (unit) {
    case "mm":
      return value * (MM_PER_INCH / PX_PER_INCH);

    case "cm":
      return value * (MM_PER_INCH / 10 / PX_PER_INCH);

    case "inch":
      return value * (INCH_PER_INCH / PX_PER_INCH);
  }
}

// ============================================
// Geometry Primitives
// ============================================

/**
 * نقطه دوبعدی در فضای سند.
 *
 * X: راست مثبت
 * Y: پایین مثبت
 */
export interface Point {
  x: number;
  y: number;
}

/**
 * اندازه دوبعدی.
 *
 * width و height باید مقادیر نامنفی باشند.
 * اعتبارسنجی هنگام ایجاد یا تغییر داده انجام می‌شود.
 */
export interface Size {
  width: number;
  height: number;
}

/**
 * مستطیل با مختصات گوشه بالا-چپ و اندازه.
 */
export interface Rect extends Point, Size {}

// ============================================
// Transform Primitives
// ============================================

/**
 * ماتریس Affine دوبعدی مطابق SVG.
 *
 * | a  c  e |
 * | b  d  f |
 * | 0  0  1 |
 *
 * x' = a*x + c*y + e
 * y' = b*x + d*y + f
 *
 * پشتیبانی از:
 * - Translation
 * - Rotation
 * - Scale
 * - Flip
 * - Skew
 */
export interface Matrix2D {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

/**
 * ماتریس همانی (بدون تبدیل).
 */
export const IDENTITY_MATRIX: Readonly<Matrix2D> = {
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  e: 0,
  f: 0,
};

/**
 * زاویه با واحد درجه.
 */
export type Angle = number;
