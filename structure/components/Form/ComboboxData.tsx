import React, { ReactElement, useEffect, useMemo, useState } from "react";
// import { ApiScope } from "st/lib/api";
import { getNestedValue } from "st/utils/utils";
import { useApiInfiniteQuery } from "st/hooks/useApi";

interface IComboboxDataProps {
  url: string;
  transformData?: (data: any) => any[];
  children: ReactElement<{
    items?: any[];
    onOpen: () => void;
    isLoading?: boolean;
    isError?: boolean;
    onScrollFetch?: VoidFunction;
    needFetchMore?: boolean;
    onSearch?: (search: string) => void;
    hasPagination?: boolean;
  }>;
  fetchFirst?: boolean;
  params?: Record<string, string | number | boolean>;
  queryKey: readonly unknown[];
  datakey?: string;
  id?: string;
  label?: string;
  afterFetch?: (data: any) => void;
  hasPagination?: boolean;
  searchKey?: string;
  totalItemsKey?: string;
}

const PAGE_SIZE = 10;

const ComboboxData: React.FC<IComboboxDataProps> = ({
  url,
  transformData,
  children,
  fetchFirst = false,
  params,
  queryKey,
  datakey,
  afterFetch,
  id = "id",
  label = "label",
  // scope = "public",
  hasPagination = false,
  searchKey = "search",
  totalItemsKey = "data.pagination.total",
}) => {
  const [enabled, setEnabled] = useState(fetchFirst);
  const [search, setSearch] = useState("");

  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    // Allow dependent comboboxes (e.g. city after province is set)
    // to start fetching when `fetchFirst` becomes true after mount.
    if (fetchFirst) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setEnabled(true);
    }
  }, [fetchFirst]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Serializable params for the query key. A params *function* alone is not
  // hashed by React Query, so dependent filters would never refetch.
  const queryParams = useMemo(
    () => ({
      ...params,
      ...(hasPagination
        ? {
            pageSize: PAGE_SIZE,
            [searchKey]: debouncedSearch,
          }
        : {}),
    }),
    [params, hasPagination, searchKey, debouncedSearch],
  );

  const paramsReady =
    !params || Object.values(params).every((v) => v != null && v !== "");

  const {
    data,
    isLoading,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
  } = useApiInfiniteQuery({
    url,
    queryKey: [...queryKey, debouncedSearch, queryParams],
    params: ({ pageParam }) => ({
      ...queryParams,
      ...(hasPagination ? { page: pageParam } : {}),
    }),

    initialPageParam: 1,

    getNextPageParam: (lastPage: any, allPages: any[]) => {
      if (!hasPagination) return undefined;

      const totalItems = getNestedValue(lastPage, totalItemsKey);

      const loadedItems = allPages.reduce((acc, page) => {
        const pageData = datakey ? getNestedValue(page, datakey) : page;

        return acc + (pageData?.length ?? 0);
      }, 0);

      return loadedItems < totalItems ? allPages.length + 1 : undefined;
    },

    queryOptions: {
      enabled: enabled && paramsReady,
    },

    onSuccess: (data) => {
      afterFetch?.(data);
    },

    hasToast: false,
  });

  const items = useMemo(() => {
    if (!data?.pages) return [];

    return data.pages.flatMap((page: any) => {
      const pageData = datakey ? getNestedValue(page, datakey) : page;

      const mappedItems = transformData
        ? transformData(pageData)
        : (pageData ?? []).map((it: any) => ({
            ...it,
            id: getNestedValue(it, id),
            label: getNestedValue(it, label),
          }));
      return mappedItems;
    });
  }, [data, datakey, transformData, id, label]);

  const onSearch = (value: string) => {
    setSearch(value);
  };

  const onScrollFetch = () => {
    if (!hasPagination) return;

    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return React.cloneElement(children, {
    items,
    onOpen: () => {
      setEnabled(true);
    },
    onScrollFetch,
    needFetchMore: !!hasNextPage,
    onSearch,
    hasPagination,
    isLoading: isLoading || isFetchingNextPage,
    isError,
  });
};

export default ComboboxData;
