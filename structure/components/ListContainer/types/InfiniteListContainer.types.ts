import { PropsWithChildren } from "react";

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
}

export interface IInfiniteListContainerProps extends PropsWithChildren {
  url: string;
  queryKey: readonly [string];
  defaultPageSize?: number;
  params?: Record<string, string | number | boolean>;
  needParamsForFetch?: string[];
  defaultSortBy?: string;
  hasNextPageKey?:string
}
