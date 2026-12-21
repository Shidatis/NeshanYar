import {
  Table as RacTable,
  TableHeader,
  Column as AriaColumn,
  TableBody,
  Row,
  Cell,
  Selection,
} from "react-aria-components";
import {
  columnSizeStyle,
  createSelectionColumn,
  getValue,
  humanize,
  SELECTION_FIELD,
  valueConvertor,
} from "./utils/tableUtils";
import { useBreakpoint, useDeferredLoading } from "./hook/tableHook";
import { renderRowAction } from "./shared/renderRowAction";
import { Column, ITableProps, Breakpoint } from "./types/Table.types";
import { cn } from "st/utils/utils";
import EmptyStateDefault from "./EmptyStateDefault";
import TableErrorState from "./TableErrorState";
import TableIllustratedEmpty from "./TableIllustratedEmpty";
import { TableSkeleton } from "./TableSkeleton";
import { useMemo, useState } from "react";
import TablePagination from "./TableRelated/TablePagination";
import TruncateWithTooltip from "st/components/TruncateWithTooltip";
import {
  tableStyle,
  tableHeaderStyle,
  tableHeaderCellStyle,
  tableHeaderDividerStyle,
  tableBodyStyle,
  tableRowStyle,
  tableBodyCellStyle,
  tableDetailCellStyle,
  tableBodyCellWrapper,
  tableBodyDividerStyle,
  getTruncateWrapperClassName,
  getTruncateInnerWrapperClassName,
} from "./shared/tableStyles";
import { resolveTableRowKey } from "./utils/tableUtils";
import "./table-columns.css";
// import { IconIcInfoCircle, IconIcSortFromTopToBottom } from "icons";

const DETAIL_ROW_SUFFIX = "-detail";

const BREAKPOINT_ORDER: Record<Breakpoint, number> = {
  xs: 0,
  sm: 1,
  md: 2,
  lg: 3,
  xl: 4,
  "2xl": 5,
};

const isResponsiveHidden = <T,>(col: Column<T>, breakpoint: Breakpoint) => {
  const current = BREAKPOINT_ORDER[breakpoint];

  if (
    col.responsive?.hideBelow &&
    current < BREAKPOINT_ORDER[col.responsive.hideBelow]
  ) {
    return true;
  }

  if (
    col.responsive?.hideAbove &&
    current > BREAKPOINT_ORDER[col.responsive.hideAbove]
  ) {
    return true;
  }

  return false;
};

export function Table<T extends Record<string, any>>({
  title,
  columns,
  data,
  rowKey = "id",
  renderEmptyState,
  hasEmptyLogo = true,
  emptyState,
  hasFilter = false,
  filteredEmptyTitle = "داده‌ای یافت نشد",
  filteredEmptyDescription = "با فیلترهای فعلی نتیجه‌ای پیدا نشد.",
  className,
  onRowClick,
  canClickRow,
  api,
  hasDetailRow,
  selectionMode = "none",
  selectedKeys,
  onSelectionChange,
  onRowClickOnBreakpoint,
  isLoading,
  isError,
  errorMessage,
  onRefetch,
  totalItems,
  pageNumber,
  setPageNumber,
  hasPagination,
  paginationPlacement = "pinned",
  pageSize = 10,
  sortBy,
  sortAscending = false,
  setSorting,
  tableBodyClassName,
  tableBodyCellClassName,
  tableHeaderCellClassName,
  fullData,
  onFullDataChange,
  variant = "primary",
}: ITableProps<T>) {
  const breakpoint = useBreakpoint();
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const ActionClmn = columns.find((it) => it.field === "action");

  const enhancedColumns = useMemo(() => {
    if (selectionMode === "none") return columns;

    const selectionCol = createSelectionColumn<T>({ selectionMode });

    return [selectionCol, ...columns] as Column<T>[];
  }, [selectionMode, columns]);

  // hideBelow / hideAbove on action control when detail can open
  const useDetailRow =
    !!hasDetailRow &&
    !!ActionClmn?.render &&
    !isResponsiveHidden(ActionClmn, breakpoint);

  const visibleColumns = enhancedColumns.filter((col) => {
    // With hasDetailRow, action is never a normal column — only expandable detail
    if (col.field === "action" && hasDetailRow) return false;
    if (isResponsiveHidden(col, breakpoint)) return false;
    return true;
  });

  const flattenedRows = useMemo(() => {
    type FlatRow = {
      id: string;
      type: "data" | "action";
      data: T;
      ix: number;
    };

    return data.flatMap((row, ix) => {
      const key = resolveTableRowKey(row, rowKey);
      const items: FlatRow[] = [{ id: key, type: "data", data: row, ix }];

      if (useDetailRow && expandedKey === key) {
        items.push({
          id: `${key}${DETAIL_ROW_SUFFIX}`,
          type: "action",
          data: row,
          ix,
        });
      }
      return items;
    });
  }, [data, useDetailRow, expandedKey, rowKey]);

  const dataTable = isError || isLoading ? [] : flattenedRows;

  const isRowClickEnabled =
    onRowClickOnBreakpoint?.includes(breakpoint) ?? true;

  const OtherMode = data.length === 0 || isLoading || isError;

  const showIllustratedEmpty =
    !isLoading && !isError && data.length === 0 && !hasFilter && !!emptyState;
  const awaitingFirstResult = !!isLoading && data.length === 0;
  const showSkeleton = useDeferredLoading(awaitingFirstResult);

  const rowHeaderField = visibleColumns.find(
    (col) => col.field !== SELECTION_FIELD,
  )?.field;

  const detailRowKeys = useMemo(
    () =>
      flattenedRows.filter((row) => row.type === "action").map((it) => it.id),
    [flattenedRows],
  );

  const handleSelectionChange = (keys: Selection) => {
    const selectableKeys = data.map((row) => resolveTableRowKey(row, rowKey));

    const nextKeys =
      keys === "all"
        ? new Set(selectableKeys)
        : new Set(
            Array.from(keys, String).filter(
              (key) => !key.endsWith(DETAIL_ROW_SUFFIX),
            ),
          );

    onSelectionChange?.(nextKeys);

    if (onFullDataChange) {
      const knownRows = new Map<string, T>();
      fullData?.forEach((row) =>
        knownRows.set(resolveTableRowKey(row, rowKey), row),
      );
      data.forEach((row) => knownRows.set(resolveTableRowKey(row, rowKey), row));

      onFullDataChange(
        Array.from(nextKeys)
          .map((key) => knownRows.get(key))
          .filter((row): row is T => !!row),
      );
    }
  };

  if (awaitingFirstResult && !showSkeleton) {
    return <div className="min-h-48" aria-busy aria-label="در حال بارگذاری" />;
  }

  if (showIllustratedEmpty) {
    return (
      <div className="animate-in fade-in duration-300">
        <TableIllustratedEmpty {...emptyState} />
      </div>
    );
  }

  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <div
        className={cn(
          "custom-rac-table border-border-subtle rounded-12r w-full min-w-0 overflow-hidden border",
        )}
      >
        <div className="w-full max-w-full min-w-0 overflow-x-auto">
          <RacTable
            aria-label="Data table"
            className={cn(tableStyle())}
            key={`table-${breakpoint}-${visibleColumns.length}`}
            selectionMode={selectionMode}
            selectionBehavior="toggle"
            selectedKeys={selectedKeys}
            onSelectionChange={handleSelectionChange}
            disabledKeys={detailRowKeys}
            disabledBehavior="selection"
          >
            <TableHeader className={tableHeaderStyle({ variant })}>
              {visibleColumns.map((col, index) => (
                <AriaColumn
                  key={col.field + index}
                  id={col.field + index}
                  allowsSorting={col.hasSort}
                  className={cn(
                    tableHeaderCellStyle({ hasSort: !!col.hasSort }),
                    tableHeaderCellClassName,
                    col.headerClassName,
                    col.renderCol ? "p-0!" : "",
                  )}
                  isRowHeader={col.field === rowHeaderField}
                  width={col.width}
                  maxWidth={col.maxWidth}
                  minWidth={col.minWidth}
                  style={columnSizeStyle(col)}
                  data-col-sized={
                    col.width != null ||
                    col.minWidth != null ||
                    col.maxWidth != null
                  }
                >
                  <div className={tableHeaderDividerStyle({ variant })}>
                    {col.renderCol ? (
                      col.renderCol
                    ) : col.hasSort ? (
                      <span
                        className={cn(
                          "gap-2x flex w-full cursor-pointer items-center justify-start p-1 transition-all active:scale-103",
                          (col?.sortKey && sortBy === col?.sortKey) ||
                            sortBy === col.field
                            ? "text-primary-default"
                            : "",
                        )}
                        onClick={() => {
                          const sortName = col.sortKey ?? col.field;
                          if (sortBy === sortName) setSorting?.(!sortAscending);
                          else
                            setSorting?.(
                              sortAscending,
                              col.sortKey ?? col.field,
                            );
                        }}
                      >
                        <span>{col.title ?? humanize(col.field)}</span>
                        {/* <IconIcSortFromTopToBottom
                          className={cn(
                            sortAscending ? "-rotate-180" : "",
                            "transition-all duration-75 ease-in",
                          )}
                          viewBox="0 0 20 20"
                          width={20}
                          height={20}
                        /> */}
                      </span>
                    ) : (
                      (col.title ?? humanize(col.field))
                    )}
                  </div>
                </AriaColumn>
              ))}
            </TableHeader>
            <TableBody
              items={dataTable}
              dependencies={[
                columns,
                expandedKey,
                onRowClick,
                canClickRow,
                isRowClickEnabled,
                useDetailRow,
                variant,
                tableBodyCellClassName,
                selectionMode,
                breakpoint,
              ]}
              className={cn(
                tableBodyStyle({ variant }),
                OtherMode ? "h-auto" : "",
                tableBodyClassName,
              )}
              renderEmptyState={(props) => {
                if (isLoading) {
                  if (!showSkeleton && data.length === 0) return null;
                  return <TableSkeleton columns={visibleColumns.length} />;
                }

                if (isError) {
                  return (
                    <TableErrorState
                      message={errorMessage}
                      onRefetch={onRefetch}
                    />
                  );
                }

                return renderEmptyState ? (
                  renderEmptyState(props)
                ) : hasFilter ? (
                  <EmptyStateDefault
                    layout="inline"
                    title={filteredEmptyTitle}
                    description={filteredEmptyDescription}
                    hasLogo={hasEmptyLogo}
                    {...props}
                  />
                ) : (
                  <EmptyStateDefault hasLogo={hasEmptyLogo} {...props} />
                );
              }}
            >
              {(item) => {
                const rowData = item.data;
                const isActionRow = item.type === "action";
                const rowId = resolveTableRowKey(rowData, rowKey);
                const isExpanded = !isActionRow && expandedKey === rowId;
                const rowAction =
                  !isActionRow &&
                  isRowClickEnabled &&
                  onRowClick &&
                  (canClickRow?.(rowData) ?? true)
                    ? () => onRowClick(rowData)
                    : undefined;
                const canExpand = !isActionRow && useDetailRow;

                return (
                  <Row
                    id={item.id}
                    className={cn(
                      tableRowStyle({
                        isOdd: item.ix % 2 !== 0,
                        isExpanded,
                        variant,
                      }),
                      isActionRow ? "action-row" : "",
                      (rowAction || canExpand) && "cursor-pointer",
                    )}
                    onAction={
                      canExpand
                        ? () =>
                            setExpandedKey((prev) =>
                              prev === rowId ? null : rowId,
                            )
                        : undefined
                    }
                    render={rowAction ? renderRowAction(rowAction) : undefined}
                  >
                    {isActionRow && useDetailRow ? (
                      <Cell
                        colSpan={visibleColumns.length}
                        className={cn(
                          tableDetailCellStyle(),
                          ActionClmn?.className,
                        )}
                      >
                        <div className="border-border-subtle p-16x border-t border-dashed select-text">
                          <div
                            className={tableBodyCellWrapper({
                              hasFullSize: true,
                              variant,
                            })}
                          >
                            {ActionClmn?.render?.({
                              value: getValue(rowData, ActionClmn.field),
                              rowData: rowData,
                              rowIndex: data.indexOf(rowData),
                              api,
                            })}
                          </div>
                        </div>
                      </Cell>
                    ) : (
                      visibleColumns.map((col, index) => {
                        const value = getValue(rowData, col.field);
                        const hasFullSize =
                          col.field === "action" || col.hasFullSize || false;
                        const bodyCellContentClassName = cn(
                          tableBodyCellWrapper({
                            hasFullSize: hasFullSize || !!col.className,
                            variant,
                          }),
                          col.className,
                        );

                        return (
                          <Cell
                            key={col.field + index}
                            style={columnSizeStyle(col)}
                            data-col-sized={
                              col.width != null ||
                              col.minWidth != null ||
                              col.maxWidth != null
                            }
                            className={cn(
                              tableBodyCellStyle({ variant }),
                              tableBodyCellClassName,
                              col.className,
                              col.hasTruncate && "max-w-0",
                            )}
                          >
                            <div
                              className={cn(
                                tableBodyDividerStyle({ variant }),
                                col.hasTruncate && "min-w-0 overflow-hidden",
                              )}
                            >
                              {col.render ? (
                                <div
                                  className={cn(
                                    bodyCellContentClassName,
                                    getTruncateWrapperClassName(
                                      col.hasTruncate,
                                    ),
                                  )}
                                >
                                  {col.render({
                                    value,
                                    rowData,
                                    rowIndex: data.indexOf(rowData),
                                    api,
                                  })}
                                </div>
                              ) : (
                                (() => {
                                  const convertedValue = valueConvertor(value, {
                                    hasDateFormatter: col.hasDateFormatter,
                                    hasSeparator: col.hasSeparator,
                                    hasTime: col.hasTime,
                                  });
                                  if (col.hasTruncate)
                                    return (
                                      <div
                                        className={cn(
                                          "flex",
                                          getTruncateInnerWrapperClassName(
                                            col.hasTruncate,
                                          ),
                                          bodyCellContentClassName,
                                        )}
                                      >
                                        <TruncateWithTooltip
                                          value={convertedValue}
                                          truncateAt="always"
                                          className="w-full"
                                        />
                                      </div>
                                    );
                                  return (
                                    <div className={bodyCellContentClassName}>
                                      {convertedValue}
                                    </div>
                                  );
                                })()
                              )}
                            </div>
                          </Cell>
                        );
                      })
                    )}
                  </Row>
                );
              }}
            </TableBody>
          </RacTable>
        </div>
      </div>
      {pageNumber &&
        setPageNumber &&
        !isLoading &&
        !isError &&
        hasPagination && (
          <TablePagination
            title={title}
            totalItems={totalItems ?? 0}
            onPageChange={setPageNumber}
            currentPage={pageNumber}
            itemsPerPage={pageSize}
            placement={paginationPlacement}
          />
        )}
    </div>
  );
}
