
import type { SketchDocument } from "./document";
import { isValidDocument } from "./document";
import type { SketchDocumentChange } from "./changes";

/**
 * اعمال اتمیک تغییرات سند.
 *
 * ترتیب عملیات:
 * remove → add → update → reorder → page/document
 *
 * این تابع سند ورودی را تغییر نمی‌دهد.
 * در صورت نامعتبر بودن تغییرات، Error پرتاب می‌کند.
 */
export function applyDocumentChange(
  document: SketchDocument,
  change: SketchDocumentChange
): SketchDocument {
  if (!isValidDocument(document)) {
    throw new Error("Invalid source document");
  }

  // کپی آرایه، بدون تغییر سند اصلی
  let items = [...document.items];

  // ========================================
  // 1. Remove
  // ========================================

  const removeIds = change.remove ?? [];
  const removeSet = new Set(removeIds);

  if (removeSet.size !== removeIds.length) {
    throw new Error("Duplicate remove IDs");
  }

  const existingIds = new Set(
    items.map((item) => item.id)
  );

  for (const id of removeIds) {
    if (!existingIds.has(id)) {
      throw new Error(`Item not found: ${id}`);
    }
  }

  items = items.filter(
    (item) => !removeSet.has(item.id)
  );

  // ========================================
  // 2. Add
  // ========================================

  for (const addition of change.add ?? []) {
    const { item } = addition;

    if (
      !item ||
      typeof item.id !== "string" ||
      !item.id.trim()
    ) {
      throw new Error("Invalid added item");
    }

    if (items.some((current) => current.id === item.id)) {
      throw new Error(`Duplicate item ID: ${item.id}`);
    }

    const index = addition.index ?? items.length;

    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index > items.length
    ) {
      throw new Error(`Invalid insertion index: ${index}`);
    }

    items.splice(index, 0, item);
  }

  // ========================================
  // 3. Update
  // ========================================

  const updatedIds = new Set<string>();

  for (const updated of change.update ?? []) {
    if (!updated || typeof updated.id !== "string") {
      throw new Error("Invalid updated item");
    }

    if (updatedIds.has(updated.id)) {
      throw new Error(`Duplicate update ID: ${updated.id}`);
    }

    updatedIds.add(updated.id);

    const index = items.findIndex(
      (item) => item.id === updated.id
    );

    if (index === -1) {
      throw new Error(`Item not found: ${updated.id}`);
    }

    if (items[index].type !== updated.type) {
      throw new Error(
        `Cannot change item type: ${updated.id}`
      );
    }

    items[index] = updated;
  }

  // ========================================
  // 4. Reorder
  // ========================================

  if (change.reorder !== undefined) {
    const order = change.reorder;

    const itemMap = new Map(
      items.map((item) => [item.id, item] as const)
    );

    if (
      order.length !== items.length ||
      new Set(order).size !== order.length ||
      order.some((id) => !itemMap.has(id))
    ) {
      throw new Error("Invalid item order");
    }

    items = order.map((id) => itemMap.get(id)!);
  }

  // ========================================
  // 5. Page + Document
  // ========================================

  const nextDocument: SketchDocument = {
    ...document,
    ...change.document,
    page: {
      ...document.page,
      ...change.page,
    },
    items,
  };

  // ========================================
  // Final Validation
  // ========================================

  if (!isValidDocument(nextDocument)) {
    throw new Error("Invalid document after change");
  }

  return nextDocument;
}