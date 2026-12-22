"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { ListContainerContext } from "st/components/ListContainer";
import type { IListContextValue } from "st/components/ListContainer";
import { useUrlFilters } from "st/components/ListContainer/utils/useUrlFilters";
import {
  cleanFilters,
  filtersChanged,
} from "st/components/ListContainer/utils/urlFilters";
import {
  ADMIN_DOCUMENT_STATUS_LABEL,
  type AdminDocumentItem,
  type AdminDocumentStatus,
  type AdminDocumentsListResponse,
} from "./documents.types";
import {
  createAdminDocumentsMock,
  summarizeAdminDocuments,
} from "./documents.mock";

const URL_FILTER_KEYS = ["search", "status", "planCode", "sort"] as const;
const DEFAULT_FILTERS = { sort: "newest" };
const DEFAULT_PAGE_SIZE = 10;

type AdminDocumentsMockContextValue = {
  updateStatus: (id: string, status: AdminDocumentStatus) => void;
};

const AdminDocumentsMockContext =
  createContext<AdminDocumentsMockContextValue | null>(null);

export const useAdminDocumentsMock = () => {
  const context = useContext(AdminDocumentsMockContext);
  if (!context) {
    throw new Error(
      "useAdminDocumentsMock must be used within AdminDocumentsMockList",
    );
  }
  return context;
};

const matchesSearch = (item: AdminDocumentItem, search: string) => {
  const query = search.trim();
  if (!query) return true;
  return (
    item.userName.includes(query) || item.workspaceName.includes(query)
  );
};

const AdminDocumentsMockList = ({ children }: PropsWithChildren) => {
  const [documents, setDocuments] = useState(createAdminDocumentsMock);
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
    const status = typeof filters.status === "string" ? filters.status : "";
    const planCode =
      typeof filters.planCode === "string" ? filters.planCode : "";
    const sort = filters.sort === "oldest" ? "oldest" : "newest";

    const next = documents.filter((item) => {
      if (!matchesSearch(item, search)) return false;
      if (status && item.status !== status) return false;
      if (planCode && item.planCode !== planCode) return false;
      return true;
    });

    next.sort((a, b) => {
      const delta =
        new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      return sort === "oldest" ? delta : -delta;
    });

    return next;
  }, [documents, filters]);

  const pageItems = useMemo(() => {
    const start = (pageNumber - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, pageNumber, pageSize]);

  const data: AdminDocumentsListResponse = useMemo(
    () => ({
      data: {
        total: filteredItems.length,
        page: pageNumber,
        limit: pageSize,
        items: pageItems,
        summary: summarizeAdminDocuments(documents),
      },
    }),
    [documents, filteredItems.length, pageItems, pageNumber, pageSize],
  );

  const hasFilter = useMemo(
    () => filtersChanged(cleanFilters(filters), cleanFilters(DEFAULT_FILTERS)),
    [filters],
  );

  const updateStatus = useCallback(
    (id: string, status: AdminDocumentStatus) => {
      setDocuments((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                status,
                statusLabel: ADMIN_DOCUMENT_STATUS_LABEL[status],
              }
            : item,
        ),
      );
    },
    [],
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
      setFilters(
        { sort: nextAscending ? "oldest" : "newest" },
        "add",
      );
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
    <AdminDocumentsMockContext.Provider value={{ updateStatus }}>
      <ListContainerContext.Provider value={listValue}>
        {children}
      </ListContainerContext.Provider>
    </AdminDocumentsMockContext.Provider>
  );
};

export default AdminDocumentsMockList;
