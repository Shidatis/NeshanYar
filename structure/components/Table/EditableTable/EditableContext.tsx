"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useListContainer } from "st/components/ListContainer/context/ListContainerContext";
import {
  ColumnGroup,
  EditableContextValue,
  EditableTableMode,
  ShellColumn,
} from "./types";

const EditableTableContext = createContext<EditableContextValue<any> | null>(
  null,
);

const defaultIsDraftRow = <T extends Record<string, any>>(
  row: T,
  rowKey: keyof T,
) => String(row[rowKey]).startsWith("draft-");

interface EditableTableProviderProps<T extends Record<string, any>> {
  children: ReactNode;
  columns: ShellColumn<T>[];
  columnGroups?: ColumnGroup[];
  rowKey: keyof T;
  mode?: EditableTableMode;
  onConfirmEdit: (original: T, draft: T) => Promise<void>;
  onDelete?: (row: T) => Promise<void>;
  createDraftRow?: () => T;
  isDraftRow?: (row: T) => boolean;
}

export function EditableTableProvider<T extends Record<string, any>>({
  children,
  columns,
  columnGroups,
  rowKey,
  mode = "row-edit",
  onConfirmEdit,
  onDelete,
  createDraftRow,
  isDraftRow: isDraftRowProp,
}: EditableTableProviderProps<T>) {
  const { refetch } = useListContainer();
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingRow, setEditingRow] = useState<T | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftRows, setDraftRows] = useState<T[]>([]);

  const isDraftRow = useCallback(
    (row: T) =>
      isDraftRowProp ? isDraftRowProp(row) : defaultIsDraftRow(row, rowKey),
    [isDraftRowProp, rowKey],
  );

  const hasDraftRow = draftRows.length > 0;

  const removeDraft = useCallback(
    (row: T) => {
      const key = String(row[rowKey]);
      setDraftRows((prev) => prev.filter((item) => String(item[rowKey]) !== key));
    },
    [rowKey],
  );

  const startEdit = useCallback(
    (row: T) => {
      setEditingKey(String(row[rowKey]));
      setEditingRow(row);
    },
    [rowKey],
  );

  const cancelEdit = useCallback(
    (row?: T) => {
      const target = row ?? editingRow;
      if (target && isDraftRow(target)) {
        removeDraft(target);
      }
      setEditingKey(null);
      setEditingRow(null);
    },
    [editingRow, isDraftRow, removeDraft],
  );

  const addDraftRow = useCallback(() => {
    if (!createDraftRow || hasDraftRow) return;

    const row = createDraftRow();
    setDraftRows([row]);
    setEditingKey(String(row[rowKey]));
    setEditingRow(row);
  }, [createDraftRow, hasDraftRow, rowKey]);

  const confirmEdit = useCallback(
    async (draft: T, originalRow?: T) => {
      const original = originalRow ?? editingRow;
      if (!original) return;

      setIsSubmitting(true);
      try {
        await onConfirmEdit(original, draft);
        if (isDraftRow(original)) removeDraft(original);
        await refetch();
        setEditingKey(null);
        setEditingRow(null);
      } finally {
        setIsSubmitting(false);
      }
    },
    [editingRow, onConfirmEdit, refetch, isDraftRow, removeDraft],
  );

  const handleDelete = useCallback(
    async (row: T) => {
      if (isDraftRow(row)) {
        removeDraft(row);
        if (editingKey === String(row[rowKey])) {
          setEditingKey(null);
          setEditingRow(null);
        }
        return;
      }

      await onDelete?.(row);
      await refetch();
    },
    [isDraftRow, removeDraft, editingKey, rowKey, onDelete, refetch],
  );

  const isEditing = useCallback(
    (row: T) => editingKey === String(row[rowKey]),
    [editingKey, rowKey],
  );

  const value = useMemo<EditableContextValue<T>>(
    () => ({
      editingKey,
      editingRow,
      isEditing,
      isSubmitting,
      columns,
      columnGroups,
      rowKey,
      mode,
      draftRows,
      startEdit,
      cancelEdit,
      confirmEdit,
      addDraftRow,
      onDelete: handleDelete,
      isDraftRow,
      hasDraftRow,
    }),
    [
      editingKey,
      editingRow,
      isEditing,
      isSubmitting,
      columns,
      columnGroups,
      rowKey,
      mode,
      draftRows,
      startEdit,
      cancelEdit,
      confirmEdit,
      addDraftRow,
      handleDelete,
      isDraftRow,
      hasDraftRow,
    ],
  );

  return (
    <EditableTableContext.Provider value={value}>
      {children}
    </EditableTableContext.Provider>
  );
}

export function useEditableTable<T extends Record<string, any>>() {
  const context = useContext(EditableTableContext);

  if (!context) {
    throw new Error("useEditableTable must be used within EditableTableProvider");
  }

  return context as EditableContextValue<T>;
}
