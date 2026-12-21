"use client";

import { useApiQuery } from "st/hooks/useApi";
import { useMemo, useState } from "react";
import {
  IListContainerProps,
  IListContextValue,
} from "./types/ListContainer.types";
import { ListContainerContext } from "./context/ListContainerContext";
import { useUrlFilters } from "./utils/useUrlFilters";
import { cleanFilters, filtersChanged } from "./utils/urlFilters";

const ListContainer = ({
  url: defaultUrl,
  queryKey: defaultQueryKey,
  initialData,
  defaultPageSize = 8,
  params: InitParams,
  defaultFilters = {},
  needParamsForFetch,
  enabled = true,
  children,
  hasPagination = true,
  defaultSortBy,
  urlFilterPrefix,
  urlFilterKeys,
}: IListContainerProps) => {
  const [url, setUrl] = useState(defaultUrl);
  const [queryKey, setQueryKey] = useState<readonly unknown[]>(defaultQueryKey);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [sortBy, setSortBy] = useState<string | undefined>(defaultSortBy);
  const [sortAscending, setSortAscending] = useState(false);

  const { filters, setFilters, resetFilters } = useUrlFilters({
    prefix: urlFilterPrefix,
    keys: urlFilterKeys,
    defaultFilters,
    onChange: () => setPageNumber(1),
  });

  const params = useMemo(() => {
    const base: Record<string, string | number | boolean | undefined> = {
      ...InitParams,
      sortBy,
      ...filters,
    };
    if (hasPagination) {
      base.page = pageNumber;
      base.limit = pageSize;
    }
    return base;
  }, [InitParams, sortBy, filters, hasPagination, pageNumber, pageSize]);

  const canFetch = useMemo(() => {
    if (!needParamsForFetch?.length) return true;
    return needParamsForFetch.every(
      (key) =>
        params[key] !== undefined && params[key] !== null && params[key] !== "",
    );
  }, [needParamsForFetch, params]);

  const isInitialRequest =
    url === defaultUrl &&
    JSON.stringify(queryKey) === JSON.stringify(defaultQueryKey) &&
    pageNumber === 1 &&
    pageSize === defaultPageSize &&
    sortBy === defaultSortBy &&
    JSON.stringify(filters) === JSON.stringify(defaultFilters);

  const hasFilter = useMemo(
    () => filtersChanged(cleanFilters(filters), cleanFilters(defaultFilters)),
    [filters, defaultFilters],
  );

  const { data, isLoading, isError, refetch, isFetched } = useApiQuery({
    url,
    queryKey,
    params,
    queryOptions: {
      enabled: enabled && canFetch,
      initialData: isInitialRequest ? initialData : undefined,
      ...(isInitialRequest && initialData ? { staleTime: 60_000 } : {}),
    },
  });

  const setSorting = (nextAscending: boolean, newSortBy?: string | "reset") => {
    if (newSortBy) {
      setSortBy(newSortBy === "reset" ? undefined : newSortBy);
    }
    setSortAscending(nextAscending);
    setPageNumber(1);
  };

  const setSource = ({
    url: nextUrl,
    queryKey: nextQueryKey,
  }: {
    url: string;
    queryKey: readonly unknown[];
  }) => {
    setUrl(nextUrl);
    setQueryKey(nextQueryKey);
    setPageNumber(1);
  };

  const value: IListContextValue = {
    pageNumber,
    pageSize,
    filters,
    sortBy,
    sortAscending,
    setPageNumber,
    setPageSize,
    setFilters,
    setSorting,
    resetFilters,
    hasPagination,
    data,
    isLoading,
    isError,
    refetch,
    isFetched,
    hasFilter,
    setUrl,
    setQueryKey,
    setSource,
    resetUrl: () => setUrl(defaultUrl),
    resetQueryKey: () => setQueryKey(defaultQueryKey),
    resetSource: () => {
      setUrl(defaultUrl);
      setQueryKey(defaultQueryKey);
    },
  };

  return (
    <ListContainerContext.Provider value={value}>
      {children}
    </ListContainerContext.Provider>
  );
};

export default ListContainer;
