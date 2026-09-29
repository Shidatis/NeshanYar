"use client";

import { EditableTableResponsiveProps } from "./types";
import { useEditableTable } from "./EditableContext";
import ViewRow from "./ViewRow";
import { TableGridBody, TableGridEmptyRow } from "../shared/TableGrid";
import EmptyStateDefault from "../EmptyStateDefault";
import { TableSkeleton } from "../TableSkeleton";
import { useDeferredLoading } from "../hook/tableHook";

interface EditableTableDesktopBodyProps<T extends Record<string, any>> {
  rows: T[];
  rowKey: keyof T;
  EditRowForm: EditableTableResponsiveProps<T>["EditRowForm"];
  renderEmptyState?: EditableTableResponsiveProps<T>["renderEmptyState"];
  hasEmptyLogo?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
}

export function EditableTableDesktopBody<T extends Record<string, any>>({
  rows,
  rowKey,
  EditRowForm,
  renderEmptyState,
  hasEmptyLogo,
  isLoading,
  isError,
  errorMessage,
}: EditableTableDesktopBodyProps<T>) {
  const { columns, columnGroups, isEditing, mode } = useEditableTable<T>();
  const colSpan = Math.max(columns.length, 1);
  const awaitingFirstResult = !!isLoading && rows.length === 0;
  const showSkeleton = useDeferredLoading(awaitingFirstResult);
  const isEmpty = !isLoading && !isError && rows.length === 0;

  return (
    <TableGridBody isEmpty={isEmpty}>
      {awaitingFirstResult && !showSkeleton && (
        <TableGridEmptyRow colSpan={colSpan}>
          <div className="min-h-48" aria-busy />
        </TableGridEmptyRow>
      )}
      {showSkeleton && (
        <TableGridEmptyRow colSpan={colSpan}>
          <TableSkeleton columns={colSpan} className="px-0" />
        </TableGridEmptyRow>
      )}

      {isError && !isLoading && (
        <TableGridEmptyRow colSpan={colSpan}>
          <div className="gap-2x py-8x body-base flex w-full flex-col items-center justify-center text-red-500">
            {errorMessage ?? "خطایی رخ داده است"}
          </div>
        </TableGridEmptyRow>
      )}

      {!isLoading &&
        !isError &&
        rows.map((row, index) => {
          const key = String(row[rowKey]);
          const showEditForm = mode === "inline-all" || isEditing(row);

          if (showEditForm) {
            return (
              <EditRowForm
                key={key}
                row={row}
                rowIndex={index}
                columns={columns}
                columnGroups={columnGroups}
              />
            );
          }

          return (
            <ViewRow
              key={key}
              row={row}
              rowIndex={index}
              columns={columns}
              columnGroups={columnGroups}
              rowId={key}
            />
          );
        })}

      {isEmpty && (
        <TableGridEmptyRow colSpan={colSpan}>
          {renderEmptyState ? (
            renderEmptyState({} as any)
          ) : (
            <EmptyStateDefault hasLogo={hasEmptyLogo} />
          )}
        </TableGridEmptyRow>
      )}
    </TableGridBody>
  );
}

export default EditableTableDesktopBody;
