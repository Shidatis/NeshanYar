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

const InfiniteListContainer = ({
  url,
  queryKey,
  defaultPageSize = 8,
  params: initParams,
  needParamsForFetch,
  defaultSortBy,
  // scope = "public",
  hasNextPageKey = "data.pagination.hasNextPage",
  children,
}: IInfiniteListContainerProps) => {
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const [filters, setFilters] = useState<Record<string, string | number>>({});

  const [sortBy, setSortBy] = useState<string | undefined>(defaultSortBy);

  const [sortAscending, setSortAscending] = useState(false);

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

    queryFn: async ({ pageParam }) => {
      return api<any>(url, {
        method: "GET",
        // scope,
        params: {
          ...params,
          page: pageParam,
        },
      });
    },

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

  const data = useMemo(() => {
    return (
      query.data?.pages.flatMap((page) => {
        return page?.items ?? page?.data ?? page?.result ?? [];
      }) ?? []
    );
  }, [query.data]);

  const setSorting = (ascending: boolean, newSortBy?: string | "reset") => {
    if (newSortBy) {
      setSortBy(newSortBy === "reset" ? undefined : newSortBy);
    }

    setSortAscending(ascending);
  };

  const handleSetFilters = (
    newFilters: Record<string, string | number>,
    type?: "add",
  ) => {
    if (type === "add") {
      setFilters((prev) => ({
        ...prev,
        ...newFilters,
      }));
      return;
    }

    setFilters(newFilters);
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
    setFilters: handleSetFilters,
    setSorting,
    resetFilters: () => {
      setFilters({});
    },
  };

  return (
    <InfiniteListContext.Provider value={value}>
      {children}
    </InfiniteListContext.Provider>
  );
};

export default InfiniteListContainer;
