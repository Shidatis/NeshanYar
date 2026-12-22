"use client";

import { useMemo, useState, type PropsWithChildren } from "react";
import { ListContainerContext } from "st/components/ListContainer";
import type { IListContextValue } from "st/components/ListContainer";
import { useUrlFilters } from "st/components/ListContainer/utils/useUrlFilters";
import {
  cleanFilters,
  filtersChanged,
} from "st/components/ListContainer/utils/urlFilters";
import type {
  AdminUserConsumptionItem,
  AdminUserConsumptionListResponse,
} from "./userConsumption.types";
import {
  ADMIN_USER_CONSUMPTION_SUMMARY,
  createAdminUserConsumptionMock,
} from "./userConsumption.mock";

const URL_FILTER_KEYS = ["search", "planCode", "sort"] as const;
const DEFAULT_FILTERS = { sort: "newest" };
const DEFAULT_PAGE_SIZE = 6;

const matchesSearch = (item: AdminUserConsumptionItem, search: string) => {
  const query = search.trim();
  if (!query) return true;
  return (
    item.userName.includes(query) || item.workspaceName.includes(query)
  );
};

const AdminUserConsumptionMockList = ({ children }: PropsWithChildren) => {
  const [items] = useState(createAdminUserConsumptionMock);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const { filters, setFilters, resetFilters } = useUrlFilters({
    prefix: "f_",
    keys: URL_FILTER_KEYS,
    defaultFilters: DEFAULT_FILTERS,
    onChange: () => setPageNumber(1),
  });

  const filteredItems = useMemo(() => {
    const search = typeof filters.search === "string" ? filters.search : "";
    const planCode =
      typeof filters.planCode === "string" ? filters.planCode : "";
    const sort = filters.sort === "oldest" ? "oldest" : "newest";

    const next = items.filter((item) => {
      if (!matchesSearch(item, search)) return false;
      if (planCode && item.planCode !== planCode) return false;
      return true;
    });

    next.sort((a, b) => {
      const delta =
        new Date(a.lastActivityAt).getTime() -
        new Date(b.lastActivityAt).getTime();
      return sort === "oldest" ? delta : -delta;
    });

    return next;
  }, [filters, items]);

  const pageItems = useMemo(() => {
    const start = (pageNumber - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, pageNumber, pageSize]);

  const data: AdminUserConsumptionListResponse = useMemo(
    () => ({
      data: {
        total: filteredItems.length,
        page: pageNumber,
        limit: pageSize,
        items: pageItems,
        summary: ADMIN_USER_CONSUMPTION_SUMMARY,
      },
    }),
    [filteredItems.length, pageItems, pageNumber, pageSize],
  );

  const hasFilter = useMemo(
    () => filtersChanged(cleanFilters(filters), cleanFilters(DEFAULT_FILTERS)),
    [filters],
  );

  const listValue: IListContextValue = {
    pageNumber,
    pageSize,
    filters,
    sortBy: undefined,
    sortAscending: filters.sort === "oldest",
    setPageNumber,
    setPageSize,
    setFilters,
    setSorting: (nextAscending) => {
      setFilters({ sort: nextAscending ? "oldest" : "newest" }, "add");
    },
    resetFilters,
    hasPagination: true,
    data,
    isLoading: false,
    isError: false,
    refetch: () => undefined,
    isFetched: true,
    hasFilter,
    setUrl: () => undefined,
    setQueryKey: () => undefined,
    setSource: () => undefined,
    resetUrl: () => undefined,
    resetQueryKey: () => undefined,
    resetSource: () => undefined,
  };

  return (
    <ListContainerContext.Provider value={listValue}>
      {children}
    </ListContainerContext.Provider>
  );
};

export default AdminUserConsumptionMockList;
