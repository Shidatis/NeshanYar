import { ReactNode, ComponentType } from "react";
import { TableBodyRenderProps } from "react-aria-components";

export interface ColumnGroup {
  id: string;
  title?: string;
  headerClassName?: string;
  cellClassName?: string;
}

export interface ShellColumn<T> {
  id: string;
  field?: keyof T & string;
  title?: ReactNode;
  group?: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  headerClassName?: string;
  headerInnerClassName?: string;
  className?: string;
  cellInnerClassName?: string;
  hasSeparator?: boolean;
  hasFullSize?: boolean;
  renderView?: (ctx: ShellCellContext<T>) => ReactNode;
}

export interface ShellCellContext<T> {
  row: T;
  value: unknown;
  rowIndex: number;
}

export interface EditRowFormProps<T> {
  row: T;
  rowIndex: number;
  columns: ShellColumn<T>[];
  columnGroups?: ColumnGroup[];
}

export type EditableTableMode = "row-edit" | "inline-all";

export interface EditableTableResponsiveProps<T extends Record<string, any>> {
  columns: ShellColumn<T>[];
  columnGroups?: ColumnGroup[];
  rowKey?: keyof T;
  datakey?: string;
  totalItemsKey?: string;
  title?: string;
  className?: string;
  errorMessage?: string;
  hasEmptyLogo?: boolean;
  renderEmptyState?: (props: TableBodyRenderProps) => ReactNode;

  EditRowForm: ComponentType<EditRowFormProps<T>>;
  MobileCard: ComponentType<{ item: T; index: number }>;

  onConfirmEdit: (original: T, draft: T) => Promise<void>;
  onDelete?: (row: T) => Promise<void>;
  mode?: EditableTableMode;
  /** ردیف خالی برای «افزودن ردیف» — state پیش‌نویس داخل خود جدول نگه داشته می‌شود */
  createDraftRow?: () => T;
  isDraftRow?: (row: T) => boolean;
  mapRow?: (row: any) => T;
  isMobile?: boolean;
  children?: ReactNode;
}

export interface EditableContextValue<T> {
  editingKey: string | null;
  editingRow: T | null;
  isEditing: (row: T) => boolean;
  isSubmitting: boolean;
  columns: ShellColumn<T>[];
  columnGroups?: ColumnGroup[];
  rowKey: keyof T;
  mode: EditableTableMode;
  draftRows: T[];
  startEdit: (row: T) => void;
  cancelEdit: (row?: T) => void;
  confirmEdit: (draft: T, originalRow?: T) => Promise<void>;
  addDraftRow: () => void;
  onDelete?: (row: T) => Promise<void>;
  isDraftRow: (row: T) => boolean;
  hasDraftRow: boolean;
}
