import { SketchDocument, SketchDocumentChange, applyDocumentChange, isValidDocument } from "../../domain/documents";



  
  export const DEFAULT_HISTORY_LIMIT = 300;
  
  /**
   * History مستقل از Zustand و React.
   *
   * past: نسخه‌های قبلی سند
   * present: نسخه فعلی
   * future: نسخه‌هایی که با Redo برمی‌گردند
   */
  export interface DocumentHistory {
    readonly past: readonly SketchDocument[];
    readonly present: SketchDocument;
    readonly future: readonly SketchDocument[];
    readonly limit: number;
  }
  
  /**
   * ایجاد History جدید.
   */
  export function createDocumentHistory(
    document: SketchDocument,
    limit = DEFAULT_HISTORY_LIMIT
  ): DocumentHistory {
    if (!isValidDocument(document)) {
      throw new Error("Invalid document");
    }
  
    if (!Number.isInteger(limit) || limit < 1) {
      throw new Error("Invalid history limit");
    }
  
    return {
      past: [],
      present: document,
      future: [],
      limit,
    };
  }
  
  /**
   * بررسی وجود تغییر در فرمان.
   */
  function hasChanges(
    change: SketchDocumentChange
  ): boolean {
    return Boolean(
      change.add?.length ||
      change.remove?.length ||
      change.update?.length ||
      change.reorder?.length ||
      Object.keys(change.page ?? {}).length ||
      Object.keys(change.document ?? {}).length
    );
  }
  
  /**
   * ثبت یک تغییر جدید در History.
   *
   * هر Commit موفق = یک مرحله Undo.
   */
  export function commitDocumentChange(
    history: DocumentHistory,
    change: SketchDocumentChange
  ): DocumentHistory {
    if (!hasChanges(change)) {
      return history;
    }
  
    // اگر خطا رخ دهد، History قبلی تغییر نمی‌کند.
    const nextDocument = applyDocumentChange(
      history.present,
      change
    );
  
    const past = [
      ...history.past,
      history.present,
    ].slice(-history.limit);
  
    return {
      ...history,
      past,
      present: nextDocument,
      // هر تغییر جدید، مسیر Redo قبلی را حذف می‌کند.
      future: [],
    };
  }
  
  /**
   * آیا Undo امکان‌پذیر است؟
   */
  export function canUndo(
    history: DocumentHistory
  ): boolean {
    return history.past.length > 0;
  }
  
  /**
   * آیا Redo امکان‌پذیر است؟
   */
  export function canRedo(
    history: DocumentHistory
  ): boolean {
    return history.future.length > 0;
  }
  
  /**
   * برگشت به نسخه قبلی.
   */
  export function undoDocument(
    history: DocumentHistory
  ): DocumentHistory {
    if (!canUndo(history)) {
      return history;
    }
  
    const previous =
      history.past[history.past.length - 1];
  
    return {
      ...history,
      past: history.past.slice(0, -1),
      present: previous,
      future: [
        ...history.future,
        history.present,
      ],
    };
  }
  
  /**
   * بازگرداندن تغییر Undo شده.
   */
  export function redoDocument(
    history: DocumentHistory
  ): DocumentHistory {
    if (!canRedo(history)) {
      return history;
    }
  
    const next =
      history.future[history.future.length - 1];
  
    return {
      ...history,
      past: [
        ...history.past,
        history.present,
      ].slice(-history.limit),
      present: next,
      future: history.future.slice(0, -1),
    };
  }
  