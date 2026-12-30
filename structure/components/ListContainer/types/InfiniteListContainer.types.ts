import { PropsWithChildren } from "react";
import { QueryParams } from "st/lib/api";

export interface IInfiniteListState {
  pageSize: number;
  filters: Record<string, any>;
  sortBy?: string;
  sortAscending: boolean;
}

export interface IInfiniteListContextValue extends IInfiniteListState {
  data: any[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  isError: boolean;
  error?: unknown;
  isFetchNextPageError: boolean;
  isFetched?: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  refetch: () => void;
  setPageSize: (size: number) => void;
  setFilters: (filters: Record<string, any>, type?: "add") => void;
  setSorting: (sortAscending: boolean, sortBy?: string | "reset") => void;
  resetFilters: VoidFunction;
  hasFilter: boolean;
}

export interface IInfiniteListContainerProps extends PropsWithChildren {
  url: string;
  queryKey: readonly [string];
  defaultPageSize?: number;
  params?: Record<string, string | number | boolean>;
  defaultFilters?: QueryParams;
  needParamsForFetch?: string[];
  defaultSortBy?: string;
  /** Path to the items array on each page response. Defaults to `data.items`. */
  datakey?: string;
  totalItemsKey?: string;
  hasNextPageKey?: string;
  urlFilterPrefix?: string;
  urlFilterKeys?: readonly string[];
}
