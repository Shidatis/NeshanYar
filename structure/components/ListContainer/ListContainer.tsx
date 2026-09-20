"use client";
import { useApiQuery } from "st/hooks/useApi";
import { useMemo, useState } from "react";
import {
  IListContainerProps,
  IListContextValue,
} from "./types/ListContainer.types";
import { ListContainerContext } from "./context/ListContainerContext";
import { QueryParams } from "st/lib/api";

const ListContainer = ({
  url: defaultUrl,
  queryKey: defaultQueryKey,
  initialData,
  defaultPageSize = 8,
  params: InitParams,
  defaultFilters = {},
  needParamsForFetch,
  children,
  hasPagination = true,
  defaultSortBy,
}: IListContainerProps) => {
  const [url, setUrl] = useState<string>(defaultUrl);
  const [queryKey, setQueryKey] = useState<readonly unknown[]>(defaultQueryKey);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [filters, setFilters] = useState<QueryParams>(defaultFilters);
  const [sortBy, setSortBy] = useState<string | undefined>(defaultSortBy);
  const [sortAscending, setSortAscending] = useState<boolean>(false);

  // const sortfilter = useMemo(() => {
  //   return { sortOrder: sortAscending ? "ASC" : "DESC" };
  // }, [sortAscending]);

  const params: Record<string, string | number | boolean | undefined> =
    useMemo(() => {
      const base: Record<string, string | number | boolean | undefined> = {
        ...InitParams,
        sortBy,
        // ...sortfilter,
        ...filters,
      };

      if (hasPagination) {
        base.page = pageNumber;
        base.limit = pageSize;
      }

      return base;
    }, [
      InitParams,
      sortBy,
      // sortfilter,
      filters,
      hasPagination,
      pageNumber,
      pageSize,
    ]);

  const canFetch = useMemo(() => {
    if (!needParamsForFetch || needParamsForFetch.length === 0) return true;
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

  const { data, isLoading, isError, refetch, isFetched } = useApiQuery({
    url,
    queryKey,
    params,
    queryOptions: {
      enabled: canFetch,
      initialData: isInitialRequest ? initialData : undefined,
      ...(isInitialRequest && initialData ? { staleTime: 60_000 } : {}),
    },
  });

  const setSorting = (sortAscending: boolean, newSortBy?: string | "reset") => {
    if (newSortBy) {
      if (newSortBy === "reset") setSortBy(undefined);
      else setSortBy(newSortBy);
    }
    setSortAscending(sortAscending);
    setPageNumber(1);
  };

  const handleSetFilters = (
    newFilters: Record<string, string | number>,
    type?: "add",
  ) => {
    if (type === "add") setFilters((prev: any) => ({ ...prev, ...newFilters }));
    else setFilters(newFilters);
    setPageNumber(1);
  };

  const resetFilters = () => {
    setFilters({});
    setPageNumber(1);
  };

  const resetUrl = () => setUrl(defaultUrl);
  const resetQueryKey = () => setQueryKey(defaultQueryKey);
  const resetSource = () => {
    setUrl(defaultUrl);
    setQueryKey(defaultQueryKey);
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
    setFilters: handleSetFilters,
    setSorting,
    resetFilters,
    hasPagination,
    data,
    isLoading,
    isError,
    refetch,
    isFetched,
    setUrl,
    setQueryKey,
    setSource,
    resetUrl,
    resetQueryKey,
    resetSource,
  };

  return (
    <ListContainerContext.Provider value={value}>
      {children}
    </ListContainerContext.Provider>
  );
};

export default ListContainer;
