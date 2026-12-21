import { ReactNode } from "react";
import { TableBodyRenderProps } from "react-aria-components";

export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export type ValueFormatOptions = {
  hasDateFormatter?: boolean;
  hasTime?: boolean;
  hasSeparator?: boolean;
};

export interface Column<T> extends ValueFormatOptions {
  title?: string;
  field: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  responsive?: {
    hideBelow?: Breakpoint;
    hideAbove?: Breakpoint;
  };
  className?: string;
  headerClassName?: string;
  hasFullSize?: boolean;
  hasTruncate?: boolean;
  hasSort?: boolean;
  sortKey?: string;
  render?: (params: {
    value: any;
    rowData: T;
    rowIndex: number;
    api?: TableApi<T>;
  }) => ReactNode;
  renderCol?: ReactNode;
}

export interface TableApi<T> {
  openModal: (row: T) => void;
  deleteRow: (id: string | number) => void;
}

export type MobileFieldParams<T> = {
  value: any;
  rowData: T;
  rowIndex: number;
};

/** Label ثابت بالا، Value با render اختیاری */
export type MobileFieldItem<T> = ValueFormatOptions & {
  type?: "field";
  label: string;
  field?: keyof T & string;
  /** 1 = نیم‌عرض، 2 = تمام‌عرض — پیش‌فرض 1 */
  cols?: 1 | 2;
  render?: (params: MobileFieldParams<T>) => ReactNode;
};

export type MobileDividerItem = { type: "divider" };

/** دکمه‌ها، آکاردئون تودرتو، یا هر محتوای سفارشی داخل گرید */
export type MobileCustomItem<T> = {
  type: "custom";
  /** پیش‌فرض 2 (تمام‌عرض) */
  cols?: 1 | 2;
  render: (params: { rowData: T; rowIndex: number }) => ReactNode;
};

export type MobileLayoutItem<T> =
  MobileFieldItem<T> | MobileDividerItem | MobileCustomItem<T>;

export type MobileCardConfig<T> = {
  badge?: string | ((row: T, index: number) => ReactNode);
  image?: string | ((row: T, index: number) => ReactNode);
  title: ValueFormatOptions & {
    field?: keyof T & string;
    render?: (params: MobileFieldParams<T>) => ReactNode;
  };
  /** خط دوم کنار عنوان: Label + Value در یک سطر */
  subtitle?: ValueFormatOptions & {
    label?: string;
    field?: keyof T & string;
    render?: (params: MobileFieldParams<T>) => ReactNode;
  };
  summary?: MobileLayoutItem<T>[];
  expanded?: MobileLayoutItem<T>[];
  footer?: (params: { rowData: T; rowIndex: number }) => ReactNode;
};

export type TableEmptyStateConfig = {
  illustration?: string | ReactNode;
  title: string;
  subtitle?: string;
  description?: string;
};

export interface ITableProps<T> {
  title?: string;
  columns: Column<T>[];
  data: T[];
  rowKey?: keyof T | ((row: T) => string | number);
  api?: TableApi<T>;
  onRowClick?: (item: T) => void;
  canClickRow?: (item: T) => boolean;
  className?: string;
  renderEmptyState?: (props: TableBodyRenderProps) => ReactNode;
  hasEmptyLogo?: boolean;
  /**
   * When data is empty and `hasFilter` is false, hide the table and show this
   * illustrated empty state instead.
   */
  emptyState?: TableEmptyStateConfig;
  hasFilter?: boolean;
  filteredEmptyTitle?: string;
  filteredEmptyDescription?: string;
  hasDetailRow?: boolean;
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Set<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  variant?: "primary" | "secondary";
  onRowClickOnBreakpoint?: Array<Breakpoint>;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRefetch?: () => void;
  totalItems?: number | null;
  pageSize?: number;
  pageNumber?: number;
  setPageNumber?: (page: number) => void;
  hasPagination?: boolean;
  paginationPlacement?: "pinned" | "inline";
  sortBy?: string;
  sortAscending?: boolean;
  setSorting?: (sortAscending: boolean, sortBy?: string) => void;
  tableBodyClassName?: string;
  tableBodyCellClassName?: string;
  tableHeaderCellClassName?: string;
  fullData?: T[];
  onFullDataChange?: (data: T[]) => void;
}
