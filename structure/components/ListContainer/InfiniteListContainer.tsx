"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { api } from "st/lib/api";
import {
  IInfiniteListContainerProps,
  IInfiniteListContextValue,
} from "./types/InfiniteListContainer.types";
import { InfiniteListContext } from "./context/InfiniteListContext";
import { getNestedValue } from "st/utils/utils";
import { useUrlFilters } from "./utils/useUrlFilters";
import { cleanFilters, filtersChanged } from "./utils/urlFilters";

const InfiniteListContainer = ({
  url,
  queryKey,
  defaultPageSize = 8,
  params: initParams,
  defaultFilters = {},
  needParamsForFetch,
  defaultSortBy,
  hasNextPageKey = "data.pagination.hasNextPage",
  children,
  urlFilterPrefix,
  urlFilterKeys,
}: IInfiniteListContainerProps) => {
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortBy, setSortBy] = useState<string | undefined>(defaultSortBy);
  const [sortAscending, setSortAscending] = useState(false);

  const { filters, setFilters, resetFilters } = useUrlFilters({
    prefix: urlFilterPrefix,
    keys: urlFilterKeys,
    defaultFilters,
  });

  const hasFilter = useMemo(
    () => filtersChanged(cleanFilters(filters), cleanFilters(defaultFilters)),
    [filters, defaultFilters],
  );

  const params = useMemo(
    () => ({
      ...initParams,
      ...filters,
      sortBy,
      sortOrder: sortAscending ? "ASC" : "DESC",
      PageSize: pageSize,
    }),
    [initParams, filters, sortBy, sortAscending, pageSize],
  );

  const canFetch = useMemo(() => {
    if (!needParamsForFetch?.length) return true;
    return needParamsForFetch.every(
      (key) =>
        params[key] !== undefined && params[key] !== null && params[key] !== "",
    );
  }, [needParamsForFetch, params]);

  const query = useInfiniteQuery({
    queryKey: [...queryKey, params],
    enabled: canFetch,
    initialPageParam: 1,
    queryFn: async ({ pageParam }) =>
      api<any>(url, {
        method: "GET",
        params: { ...params, page: pageParam },
      }),
    getNextPageParam: (lastPage, allPages) => {
      const hasNext = hasNextPageKey
        ? getNestedValue(lastPage, hasNextPageKey)
        : undefined;

      if (typeof hasNext === "boolean") {
        return hasNext ? allPages.length + 1 : undefined;
      }

      const items = lastPage?.items ?? lastPage?.data ?? lastPage?.result ?? [];
      return items.length < pageSize ? undefined : allPages.length + 1;
    },
  });

  const data = useMemo(
    () =>
      query.data?.pages.flatMap(
        (page) => page?.items ?? page?.data ?? page?.result ?? [],
      ) ?? [],
    [query.data],
  );

  const setSorting = (ascending: boolean, newSortBy?: string | "reset") => {
    if (newSortBy) {
      setSortBy(newSortBy === "reset" ? undefined : newSortBy);
    }
    setSortAscending(ascending);
  };

  const value: IInfiniteListContextValue = {
    pageSize,
    filters,
    sortBy,
    sortAscending,
    data,
    hasNextPage: query.hasNextPage ?? false,
    fetchNextPage: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) {
        query.fetchNextPage();
      }
    },
    isLoading: query.isLoading,
    isFetchingNextPage: query.isFetchingNextPage,
    isError: query.isError,
    error: query.error,
    isFetchNextPageError: query.isFetchNextPageError,
    refetch: () => {
      query.refetch();
    },
    isFetched: query.isFetched,
    setPageSize,
    setFilters,
    setSorting,
    resetFilters,
    hasFilter,
  };

  return (
    <InfiniteListContext.Provider value={value}>
      {children}
    </InfiniteListContext.Provider>
  );
};

export default InfiniteListContainer;
