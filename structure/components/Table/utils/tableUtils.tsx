import type { CSSProperties } from "react";
import { Column, ITableProps } from "../types/Table.types";
import SelectionCheckbox from "../TableRelated/SelectionCheckbox";
import { toJalali } from "st/utils/utils";

const px = (value?: number) => (value == null ? undefined : `${value}px`);

export function columnSizeStyle(col: {
  width?: number;
  minWidth?: number;
  maxWidth?: number;
}): CSSProperties | undefined {
  if (col.width == null && col.minWidth == null && col.maxWidth == null) {
    return undefined;
  }

  const width = px(col.width ?? col.maxWidth);
  const minWidth = px(col.minWidth);
  const maxWidth = px(col.maxWidth ?? col.width);

  return {
    width,
    minWidth,
    maxWidth,
    ["--col-w" as string]: width,
    ["--col-min" as string]: minWidth,
    ["--col-max" as string]: maxWidth,
  };
}

export function getValue(obj: any, path?: string) {
  if (!path) return undefined;
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

export function humanize(str: string) {
  return str
    .replace(/[_-]/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

export function valueConvertor(
  data: string | number,
  type: {
    hasDateFormatter?: boolean;
    hasSeparator?: boolean;
    hasTime?: boolean;
  },
): string | number {
  if (data === null || data === undefined || data === "") {
    return "---";
  }

  if (type.hasDateFormatter && type.hasSeparator) {
    throw new Error(
      "Cannot use both hasDateFormatter and hasSeparator simultaneously",
    );
  }

  let result: string | number = data;

  if (type.hasDateFormatter) {
    result = toJalali(result as string, type.hasTime);
  }

  if (type.hasSeparator) {
    const numValue = typeof result === "string" ? parseFloat(result) : result;
    if (!isNaN(numValue)) {
      result = new Intl.NumberFormat("fa-IR").format(numValue);
    }
  }

  return result;
}

export const SELECTION_FIELD = "__selection__" as const;

type SelectionColumn<T> = Column<T> & { field: typeof SELECTION_FIELD };

export function createSelectionColumn<T extends Record<string, any>>({
  selectionMode,
}: {
  selectionMode: "single" | "multiple";
}): SelectionColumn<T> {
  return {
    field: SELECTION_FIELD,
    title: "انتخاب",
    width: 50,
    hasFullSize: true,
    renderCol:
      selectionMode === "multiple" ? (
        <SelectionCheckbox slot="selection" label="انتخاب همه ردیف‌ها" />
      ) : (
        <span className="sr-only">انتخاب</span>
      ),
    render: () => <SelectionCheckbox slot="selection" label="انتخاب ردیف" />,
  };
}

export function resolveTableRowKey<T extends Record<string, any>>(
  row: T,
  rowKey: NonNullable<ITableProps<T>["rowKey"]>,
) {
  return typeof rowKey === "function" ? String(rowKey(row)) : String(row[rowKey]);
}
