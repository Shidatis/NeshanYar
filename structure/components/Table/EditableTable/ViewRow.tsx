"use client";

import { ColumnGroup, ShellColumn } from "./types";
import { TableGridCell, TableGridRow } from "../shared/TableGrid";
import { getValue, valueConvertor } from "../utils/tableUtils";

interface ViewRowProps<T extends Record<string, any>> {
  row: T;
  rowIndex: number;
  columns: ShellColumn<T>[];
  columnGroups?: ColumnGroup[];
  rowId?: string;
  tableBodyCellClassName?: string;
}

export function ViewRow<T extends Record<string, any>>({
  row,
  rowIndex,
  columns,
  columnGroups,
  rowId,
  tableBodyCellClassName,
}: ViewRowProps<T>) {
  return (
    <TableGridRow id={rowId} isOdd={rowIndex % 2 !== 0}>
      {columns.map((col, index) => {
        const value = col.field ? getValue(row, String(col.field)) : undefined;

        return (
          <TableGridCell
            key={col.id}
            column={col}
            columnGroups={columnGroups}
            columnIndex={index}
            totalColumns={columns.length}
            tableBodyCellClassName={tableBodyCellClassName}
          >
            {col.renderView?.({ row, value, rowIndex }) ??
              valueConvertor(value as string | number, {
                hasSeparator: col.hasSeparator,
              })}
          </TableGridCell>
        );
      })}
    </TableGridRow>
  );
}

export default ViewRow;
