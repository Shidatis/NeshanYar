"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { getNestedValue } from "st/utils/utils";
import { useListContainer } from "st/components/ListContainer/context/ListContainerContext";
import { MobileList } from "../MobileTable/MobileList";
import {
  TableGrid,
  TableGridGroupHeader,
  TableGridHeader,
} from "../shared/TableGrid";
import { EditableTableProvider, useEditableTable } from "./EditableContext";
import EditableTableDesktopBody from "./EditableTableDesktopBody";
import { EditableTableResponsiveProps } from "./types";
import TablePagination from "../TableRelated/TablePagination";
import { TableSkeleton } from "../TableSkeleton";

const MOBILE_QUERY = "(max-width: 767.98px)";

function subscribeMobile(onChange: () => void) {
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** xs/sm on the client; undefined during SSR and hydration so both renders match. */
function useIsMobileViewport(): boolean | undefined {
  return useSyncExternalStore<boolean | undefined>(
    subscribeMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => undefined,
  );
}

function EditableTableContent<T extends Record<string, any>>({
  rows,
  rowKey,
  EditRowForm,
  MobileCard,
  columns,
  columnGroups,
  title,
  className,
  renderEmptyState,
  hasEmptyLogo = true,
  errorMessage,
  totalItemsKey,
  isMobile: isMobileProp,
}: EditableTableResponsiveProps<T> & {
  rows: T[];
  rowKey: keyof T;
}) {
  const isMobileViewport = useIsMobileViewport();
  const isMobile = isMobileProp ?? isMobileViewport;
  const { cancelEdit, editingKey } = useEditableTable<T>();

  const {
    isLoading,
    isError,
    pageNumber,
    setPageNumber,
    pageSize,
    hasPagination,
    data,
    refetch,
  } = useListContainer();

  useEffect(() => {
    if (editingKey) cancelEdit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageNumber]);

  const totalItems: number | null = totalItemsKey
    ? getNestedValue(data, totalItemsKey)
    : null;

  if (hasPagination && !totalItemsKey) {
    throw new Error("EditableTableResponsive: missing totalItemsKey");
  }

  if (isMobile === undefined) {
    return (
      <TableSkeleton
        columns={Math.min(columns.length, 6)}
        className={className}
      />
    );
  }

  return (
    <>
      {isMobile ? (
        <MobileList
          title={title}
          data={rows}
          Component={MobileCard}
          isLoading={isLoading}
          isError={isError}
          errorMessage={errorMessage}
          onRefetch={refetch}
          totalItems={totalItems ?? undefined}
          pageNumber={pageNumber}
          setPageNumber={setPageNumber}
          pageSize={pageSize}
          hasPagination={hasPagination}
          rowKey={rowKey}
          className={className}
          renderEmptyState={
            renderEmptyState ? () => renderEmptyState({} as any) : undefined
          }
        />
      ) : (
        (() => {
          const groupHeader = columnGroups?.some((g) => g.title) ? (
            <TableGridGroupHeader
              columns={columns}
              columnGroups={columnGroups}
            />
          ) : null;

          return (
            <TableGrid className={className} groupHeader={groupHeader}>
              <TableGridHeader columns={columns} columnGroups={columnGroups} />
              <EditableTableDesktopBody
                rows={rows}
                rowKey={rowKey}
                EditRowForm={EditRowForm}
                renderEmptyState={renderEmptyState}
                hasEmptyLogo={hasEmptyLogo}
                isLoading={isLoading}
                isError={isError}
                errorMessage={errorMessage}
                onRefetch={refetch}
              />
            </TableGrid>
          );
        })()
      )}

      {!isMobile &&
        pageNumber &&
        setPageNumber &&
        !isLoading &&
        !isError &&
        hasPagination && (
          <TablePagination
            title={title}
            totalItems={totalItems}
            onPageChange={setPageNumber}
            currentPage={pageNumber}
            itemsPerPage={pageSize}
            placement="pinned"
          />
        )}
    </>
  );
}

function EditableTableInner<T extends Record<string, any>>({
  columns,
  columnGroups,
  rowKey = "id" as keyof T,
  datakey = "data.items",
  totalItemsKey = "data.total",
  mode = "row-edit",
  mapRow,
  children,
  ...rest
}: EditableTableResponsiveProps<T>) {
  const { data } = useListContainer();
  const { draftRows } = useEditableTable<T>();

  const rows = useMemo(() => {
    const raw = datakey
      ? getNestedValue(data, datakey)
      : data?.items || data || [];
    const serverRows = (Array.isArray(raw) ? raw : []).map((row) =>
      mapRow ? mapRow(row) : (row as T),
    );
    return [...serverRows, ...draftRows];
  }, [data, datakey, draftRows, mapRow]);

  return (
    <>
      {children}
      <EditableTableContent
        {...rest}
        columns={columns}
        columnGroups={columnGroups}
        rowKey={rowKey}
        datakey={datakey}
        totalItemsKey={totalItemsKey}
        mode={mode}
        rows={rows}
      />
    </>
  );
}

export function EditableTableResponsive<T extends Record<string, any>>({
  columns,
  columnGroups,
  rowKey = "id" as keyof T,
  mode = "row-edit",
  createDraftRow,
  isDraftRow,
  ...rest
}: EditableTableResponsiveProps<T>) {
  return (
    <EditableTableProvider
      columns={columns}
      columnGroups={columnGroups}
      rowKey={rowKey}
      mode={mode}
      onConfirmEdit={rest.onConfirmEdit}
      onDelete={rest.onDelete}
      createDraftRow={createDraftRow}
      isDraftRow={isDraftRow}
    >
      <EditableTableInner
        {...rest}
        columns={columns}
        columnGroups={columnGroups}
        rowKey={rowKey}
        mode={mode}
        createDraftRow={createDraftRow}
        isDraftRow={isDraftRow}
      />
    </EditableTableProvider>
  );
}

export default EditableTableResponsive;

export { useEditableTable } from "./EditableContext";
export type {
  ColumnGroup,
  ShellColumn,
  EditRowFormProps,
  EditableTableResponsiveProps,
  EditableContextValue,
  ShellCellContext,
} from "./types";
