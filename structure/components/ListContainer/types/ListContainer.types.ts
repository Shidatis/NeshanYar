import { PropsWithChildren } from "react";
import { QueryParams } from "st/lib/api";

export interface IListState {
  pageNumber: number;
  pageSize: number;
  filters: Record<string, any>;
  sortBy?: string;
  sortAscending: boolean;
}

export interface IListContextValue extends IListState {
  setPageNumber: (page: number) => void;
  setPageSize: (size: number) => void;
  setFilters: (filters: Record<string, any>, type?: "add") => void;
  setSorting: (sortAscending: boolean, sortBy?: string) => void;
  setUrl: (url: string) => void;
  setQueryKey: (queryKey: readonly unknown[]) => void;
  setSource: (source: { url: string; queryKey: readonly unknown[] }) => void;
  resetUrl: VoidFunction;
  resetQueryKey: VoidFunction;
  resetSource: VoidFunction;
  resetFilters: () => void;
  data: any;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  isFetched?: boolean;
  hasPagination?: boolean;
  hasFilter: boolean;
}

export interface IListContainerProps extends PropsWithChildren {
  url: string;
  queryKey: readonly unknown[];
  initialData?: unknown;
  defaultPageSize?: number;
  params?: QueryParams;
  defaultFilters?: QueryParams;
  needParamsForFetch?: string[];
  enabled?: boolean;
  hasPagination?: boolean;
  defaultSortBy?: string;
  /** e.g. `"f_"` → `?f_status=open` maps to filter `status` */
  urlFilterPrefix?: string;
  /** Allowlist of filter keys (without prefix) synced with the URL */
  urlFilterKeys?: readonly string[];
}
