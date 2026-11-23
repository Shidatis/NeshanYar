"use client";

import { PropsWithChildren, ReactNode } from "react";
import {
  Table as RacTable,
  TableHeader,
  Column as AriaColumn,
  TableBody,
  Row,
  Cell,
  type RowProps,
} from "react-aria-components";
import { cn } from "st/utils/utils";
import {
  tableStyle,
  tableHeaderStyle,
  tableHeaderCellStyle,
  tableBodyStyle,
  tableRowStyle,
  tableBodyCellStyle,
  tableBodyCellWrapper,
} from "./tableStyles";
import { ColumnGroup, ShellColumn } from "../EditableTable/types";
import { resolveColumnGroup, buildGroupHeaderSpans } from "./columnGroupUtils";
import { humanize } from "../utils/tableUtils";
import "../table-columns.css";

interface TableGridProps extends PropsWithChildren {
  className?: string;
  ariaLabel?: string;
  groupHeader?: ReactNode;
}

export function TableGrid({
  children,
  className,
  ariaLabel = "Editable table",
  groupHeader,
}: TableGridProps) {
  return (
    <div className={cn("custom-rac-table flex min-w-0 flex-col gap-0 overflow-y-auto", className)}>
      {groupHeader}
      <div className="h-full w-full min-w-0 max-w-full overflow-x-auto">
        <RacTable aria-label={ariaLabel} className={cn(tableStyle())} selectionMode="none">
          {children}
        </RacTable>
      </div>
    </div>
  );
}

interface TableGridHeaderProps<T> {
  columns: ShellColumn<T>[];
  columnGroups?: ColumnGroup[];
  tableHeaderCellClassName?: string;
}

function TableGridGroupHeaderRow<T>({
  columns,
  columnGroups,
}: TableGridHeaderProps<T>) {
  const groupSpans = buildGroupHeaderSpans(columns, columnGroups);
  if (!groupSpans) return null;

  return (
    <div className="bg-surface-default flex w-full min-w-max overflow-hidden rounded-t-8r">
      {groupSpans.map((span, index) => (
        <div
          key={`group-${index}`}
          style={{ flex: span.colSpan }}
          className={cn(
            "body-base p-8x border-border-strong border-e text-start first:rounded-ss-8r last:rounded-se-8r last:border-none",
            span.group?.headerClassName,
          )}
        >
          {span.group?.title ?? ""}
        </div>
      ))}
    </div>
  );
}

export function TableGridHeader<T>({
  columns,
  columnGroups,
  tableHeaderCellClassName,
}: TableGridHeaderProps<T>) {
  const rowHeaderField = columns[0]?.field;

  return (
    <TableHeader className={tableHeaderStyle()}>
      {columns.map((col, index) => {
        const group = resolveColumnGroup(col, columnGroups);

        return (
          <AriaColumn
            key={col.id}
            id={col.id}
            isRowHeader={col.field === rowHeaderField}
            width={col.width}
            maxWidth={col.maxWidth}
            minWidth={col.minWidth}
            className={cn(
              tableHeaderCellStyle(),
              tableHeaderCellClassName,
              col.headerClassName,
              group?.headerClassName,
            )}
          >
            <div
              className={cn(
                "p-8x border-border-strong border-e",
                index === columns.length - 1 ? "border-none" : "",
                col.headerInnerClassName,
              )}
            >
              {col.title ?? (col.field ? humanize(String(col.field)) : "")}
            </div>
          </AriaColumn>
        );
      })}
    </TableHeader>
  );
}

export function TableGridGroupHeader<T>(props: TableGridHeaderProps<T>) {
  return <TableGridGroupHeaderRow {...props} />;
}

interface TableGridBodyProps extends PropsWithChildren {
  className?: string;
  isEmpty?: boolean;
}

export function TableGridBody({
  children,
  className,
  isEmpty,
}: TableGridBodyProps) {
  return (
    <TableBody
      className={cn(tableBodyStyle(), isEmpty ? "h-auto before:h-2" : "", className)}
    >
      {children}
    </TableBody>
  );
}

interface TableGridRowProps extends PropsWithChildren {
  id?: string;
  isOdd?: boolean;
  className?: string;
  render?: RowProps<unknown>["render"];
}

export function TableGridRow({
  children,
  id,
  isOdd,
  className,
  render,
}: TableGridRowProps) {
  return (
    <Row
      id={id}
      render={render}
      className={cn(
        tableRowStyle({ isOdd: !!isOdd, isExpanded: false }),
        className,
      )}
    >
      {children}
    </Row>
  );
}

interface TableGridCellProps<T> extends PropsWithChildren {
  column: ShellColumn<T>;
  ignoreRowClick?: boolean;
  columnGroups?: ColumnGroup[];
  columnIndex?: number;
  totalColumns?: number;
  tableBodyCellClassName?: string;
}

export function TableGridCell<T>({
  children,
  column,
  ignoreRowClick,
  columnGroups,
  columnIndex = 0,
  totalColumns = 1,
  tableBodyCellClassName,
}: TableGridCellProps<T>) {
  const group = resolveColumnGroup(column, columnGroups);
  const hasFullSize = column.hasFullSize ?? column.id === "actions";

  return (
    <Cell
      data-row-click-ignore={ignoreRowClick || undefined}
      className={cn(
        tableBodyCellStyle(),
        tableBodyCellClassName,
        column.className,
        group?.cellClassName,
      )}
      // وقتی داخل cell کلیک می‌شود، focus را به اولین input/button قابل focus بدهیم
      onPointerDown={(e) => {
        const target = e.target as HTMLElement;
        if (target.tagName !== "INPUT" && target.tagName !== "BUTTON" && target.tagName !== "SELECT" && target.tagName !== "TEXTAREA") {
          const focusable = (e.currentTarget as HTMLElement).querySelector<HTMLElement>(
            "input, button, select, textarea, [tabindex]"
          );
          if (focusable) {
            e.preventDefault();
            focusable.focus();
          }
        }
      }}
    >
      <div
        className={cn(
          "border-border-strong group-hover:border-border-default p-8x! border-e transition-[border-color]",
          columnIndex === totalColumns - 1 ? "border-none" : "",
          column.cellInnerClassName,
        )}
      >
        <div
          className={tableBodyCellWrapper({
            hasFullSize: hasFullSize || !!column.className,
          })}
        >
          {children}
        </div>
      </div>
    </Cell>
  );
}

export function TableGridEmptyRow({
  colSpan,
  children,
}: {
  colSpan: number;
  children: ReactNode;
}) {
  return (
    <Row>
      <Cell colSpan={colSpan}>{children}</Cell>
    </Row>
  );
}
