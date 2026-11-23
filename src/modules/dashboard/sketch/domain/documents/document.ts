import type { AssetId, DisplayUnit, DocumentId, Size } from "./primitives";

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

export function isValidPage(page: PageSettings): boolean {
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
 * اعتبارسنجی نمی‌کند.z
 */
export function isValidDocument(document: SketchDocument): boolean {
  if (document.schemaVersion !== SKETCH_SCHEMA_VERSION) {
    return false;
  }

  if (typeof document.id !== "string" || document.id.trim().length === 0) {
    return false;
  }

  if (typeof document.name !== "string" || !isValidPage(document.page)) {
    return false;
  }

  if (!["inch", "mm", "cm"].includes(document.displayUnit)) {
    return false;
  }

  if (!Array.isArray(document.items) || !Array.isArray(document.customFonts)) {
    return false;
  }

  const ids = new Set<string>();

  for (const item of document.items) {
    if (typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)) {
      return false;
    }

    ids.add(item.id);
  }
  // Validate group parent-child relationships.
  const itemsById = new Map(
    document.items.map((item) => [item.id, item] as const),
  );

  for (const item of document.items) {
    const parentId = item.parentId;

    // Root-level items have no parent.
    if (parentId == null) continue;

    // An item cannot be its own parent.
    if (parentId === item.id) return false;

    // Parent must exist and must be a group.
    const parent = itemsById.get(parentId);

    if (!parent || parent.type !== "group") {
      return false;
    }

    // Detect circular group references.
    const visited = new Set<string>([item.id]);

    let current: SketchItem | undefined = parent;

    while (current) {
      if (visited.has(current.id)) {
        return false;
      }

      visited.add(current.id);

      const nextId = current.parentId;

      if (nextId == null) break;

      const next = itemsById.get(nextId);

      if (!next || next.type !== "group") {
        return false;
      }

      current = next;
    }
  }

  return document.customFonts.every(
    (font) =>
      typeof font.family === "string" &&
      font.family.trim().length > 0 &&
      typeof font.assetId === "string" &&
      font.assetId.trim().length > 0,
  );
}
