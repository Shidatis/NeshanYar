
import type {
    AssetId,
    DisplayUnit,
    DocumentId,
    Size,
  } from "./primitives";
  
  import type { SketchItem } from "./items";
  
  /**
   * Sketch Document
   *
   * فقط اطلاعات قابل ذخیره سند.
   *
   * مستقل از React، Zustand، Canvas و Engine.
   */
  
  // ============================================
  // Schema Version
  // ============================================
  
  export const SKETCH_SCHEMA_VERSION = 1 as const;
  
  // ============================================
  // Page
  // ============================================
  
  export type PageSettings = Size;
  
  /**
   * ابعاد صفحه در واحد داخلی px هستند.
   *
   * جهت portrait یا landscape
   * از width و height مشخص می‌شود.
   */
  
  // ============================================
  // Assets
  // ============================================
  
  export interface CustomFont {
    family: string;
    assetId: AssetId;
  }
  
  // ============================================
  // Document
  // ============================================
  
  export interface SketchDocument {
    id: DocumentId;
  
    schemaVersion: typeof SKETCH_SCHEMA_VERSION;
  
    name: string;
  
    page: PageSettings;
  
    displayUnit: DisplayUnit;
  
    /**
     * ترتیب لایه‌ها:
     * اولین آیتم = پایین‌ترین
     * آخرین آیتم = بالاترین
     */
    items: SketchItem[];
  
    customFonts: CustomFont[];
  }
  
  // ============================================
  // Validation
  // ============================================
  
  export function isValidPage(
    page: PageSettings
  ): boolean {
    return (
      Number.isFinite(page.width) &&
      Number.isFinite(page.height) &&
      page.width > 0 &&
      page.height > 0
    );
  }
  
  /**
   * اعتبارسنجی اولیه سند.
   *
   * این تابع هندسه تک‌تک اشیا را
   * اعتبارسنجی نمی‌کند.
   */
  export function isValidDocument(
    document: SketchDocument
  ): boolean {
    if (
      document.schemaVersion !==
      SKETCH_SCHEMA_VERSION
    ) {
      return false;
    }
  
    if (
      typeof document.id !== "string" ||
      document.id.trim().length === 0
    ) {
      return false;
    }
  
    if (
      typeof document.name !== "string" ||
      !isValidPage(document.page)
    ) {
      return false;
    }
  
    if (
      !["px", "mm", "cm"].includes(
        document.displayUnit
      )
    ) {
      return false;
    }
  
    if (
      !Array.isArray(document.items) ||
      !Array.isArray(document.customFonts)
    ) {
      return false;
    }
  
    const ids = new Set<string>();
  
    for (const item of document.items) {
      if (
        typeof item.id !== "string" ||
        !item.id.trim() ||
        ids.has(item.id)
      ) {
        return false;
      }
  
      ids.add(item.id);
    }
  
    return document.customFonts.every(
      (font) =>
        typeof font.family === "string" &&
        font.family.trim().length > 0 &&
        typeof font.assetId === "string" &&
        font.assetId.trim().length > 0
    );
  }
  