"use client";

import React, { useMemo } from "react";
import EmptyStateDefault from "st/components/Table/EmptyStateDefault";
import TableErrorState from "st/components/Table/TableErrorState";
import TablePagination from "st/components/Table/TableRelated/TablePagination";
import Spinner from "st/components/Spinner";
import { cn, getNestedValue } from "st/utils/utils";
import { useListContainer } from "./context/ListContainerContext";

interface IListContentProps<T> {
  dataKey?: string;
  totalItemsKey?: string;
  className?: string;
  errorMessage?: string;
  renderEmptyState?: () => React.ReactNode;
  children: (items: T[]) => React.ReactNode;
}

/**
 * Renders the request states and pagination for data owned by ListContainer.
 */
export function ListContent<T>({
  dataKey,
  totalItemsKey = "data.total",
  className,
  errorMessage = "خطایی در دریافت اطلاعات رخ داده است",
  renderEmptyState,
  children,
}: IListContentProps<T>) {
  const {
    data: response,
    isLoading,
    isError,
    pageNumber,
    setPageNumber,
    pageSize,
    hasPagination,
    refetch,
  } = useListContainer();

  const items = useMemo(() => {
    const value = dataKey
      ? getNestedValue(response, dataKey)
      : response?.items ?? response ?? [];

    return Array.isArray(value) ? value : [];
  }, [dataKey, response]);

  const totalItems = totalItemsKey
    ? Number(getNestedValue(response, totalItemsKey) ?? 0)
    : 0;
  const showPagination =
    Boolean(hasPagination) && totalItems > pageSize && pageNumber > 0;

  return (
    <div className={cn("gap-24x flex w-full flex-col", className)}>
      <p className="sr-only" role="status" aria-live="polite">
        {isLoading || isError
          ? ""
          : items.length > 0
            ? `${(totalItems || items.length).toLocaleString("fa-IR")} مورد نمایش داده شد.`
            : "موردی برای نمایش وجود ندارد."}
      </p>
      {isLoading && (
        <div className="py-48x flex min-h-48 items-center justify-center">
          <Spinner size={64} />
        </div>
      )}

      {isError && !isLoading && (
        <TableErrorState message={errorMessage} onRefetch={refetch} />
      )}

      {!isLoading &&
        !isError &&
        items.length === 0 &&
        (renderEmptyState ? renderEmptyState() : <EmptyStateDefault />)}

      {!isLoading && !isError && items.length > 0 && children(items)}

      {showPagination && !isLoading && !isError && (
        <TablePagination
          totalItems={totalItems}
          currentPage={pageNumber}
          itemsPerPage={pageSize}
          onPageChange={setPageNumber}
          placement="inline"
        />
      )}
    </div>
  );
}
