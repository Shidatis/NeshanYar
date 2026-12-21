import type {
  ItemId,
  SketchDocument,
  SketchDocumentChange,
} from "@/modules/dashboard/sketch/domain/documents";

/**
 * اطلاعات موردنیاز یک Operation.
 *
 * Operation به Zustand یا React
 * وابسته نیست.
 */
export interface OperationContext {
  readonly document: SketchDocument;
  readonly selectedIds: readonly ItemId[];
}

/**
 * قرارداد محاسبه تغییرات سند.
 *
 * null یعنی هیچ تغییری لازم نیست.
 *
 * payload در مرز هر Operation
 * باید اعتبارسنجی شود.
 */
export interface OperationDefinition {
  readonly id: string;
  readonly label: string;

  canExecute(context: OperationContext, payload?: unknown): boolean;

  buildChange(
    context: OperationContext,
    payload?: unknown,
  ): SketchDocumentChange | null;
}
