import { ReactNode } from "react";
import { TableBodyRenderProps } from "react-aria-components";

export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export interface Column<T> {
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
  hasDateFormatter?: boolean;
  hasTime?: boolean;
  hasSeparator?: boolean;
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

export interface ITableProps<T> {
  title?: string;
  columns: Column<T>[];
  data: T[];
  rowKey?: keyof T;
  api?: TableApi<T>;
  onRowClick?: (item: T) => void;
  className?: string;
  renderEmptyState?: (props: TableBodyRenderProps) => ReactNode;
  hasEmptyLogo?: boolean;
  hasDetailRow?: boolean;
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Set<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  variant?: "primary" | "secondary";
  onRowClickOnBreakpoint?: Array<Breakpoint>;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  totalItems?: number | null;
  pageSize?: number;
  pageNumber?: number;
  setPageNumber?: (page: number) => void;
  hasPagination?: boolean;
  sortBy?: string;
  sortAscending?: boolean;
  setSorting?: (sortAscending: boolean, sortBy?: string) => void;
  tableBodyClassName?: string;
  tableBodyCellClassName?: string;
  tableHeaderCellClassName?: string;
  fullData?: T[];
  onFullDataChange?: (data: T[]) => void;
}
