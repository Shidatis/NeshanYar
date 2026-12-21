
import type { ItemId } from "./primitives";
import type { SketchItem } from "./items";
import type {
  PageSettings,
  SketchDocument,
} from "./document";

/**
 * Sketch Document — Changes
 *
 * قرارداد تغییرات اتمیک سند.
 *
 * مستقل از React، Zustand و Engine.
 */

// ============================================
// Add Item
// ============================================

export interface SketchItemAddition {
  item: SketchItem;

  /**
   * جایگاه درج در آرایه items.
   *
   * 0 = پایین‌ترین لایه
   *
   * اگر مشخص نشود، آیتم در بالاترین
   * لایه قرار می‌گیرد.
   */
  index?: number;
}

// ============================================
// Document Properties
// ============================================

export type SketchDocumentProperties =
  Partial<
    Pick<
      SketchDocument,
      "name" | "displayUnit" | "customFonts"
    >
  >;

// ============================================
// Atomic Document Change
// ============================================

export interface SketchDocumentChange {
  /**
   * حذف اشیا بر اساس شناسه.
   */
  remove?: ItemId[];

  /**
   * اضافه‌کردن اشیا.
   */
  add?: SketchItemAddition[];

  /**
   * جایگزینی کامل اشیای موجود.
   *
   * id و type نباید تغییر کنند.
   */
  update?: SketchItem[];

  /**
   * ترتیب کامل شناسه‌های اشیا
   * از پایین‌ترین تا بالاترین لایه.
   *
   * باید دقیقاً شامل تمام شناسه‌های
   * موجود پس از add/remove باشد.
   */
  reorder?: ItemId[];

  /**
   * تغییر تنظیمات صفحه.
   */
  page?: Partial<PageSettings>;

  /**
   * تغییر اطلاعات سطح سند.
   */
  document?: SketchDocumentProperties;
}
