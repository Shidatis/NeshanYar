import React from "react";
import Spinner from "../../Spinner";
import { cn } from "st/utils/utils";
import EmptyStateDefault from "../EmptyStateDefault";
import TableIllustratedEmpty from "../TableIllustratedEmpty";
import TablePagination from "../TableRelated/TablePagination";
import type { TableEmptyStateConfig } from "../types/Table.types";

export type MobileComponentType<T = any, TActions = any> = {
  item: T;
  index: number;
  itemActions?: TActions;
  isSelected?: boolean;
  onSelectionChange?: (isSelected: boolean) => void;
};

interface IMobileListProps<
  T extends Record<string, any> = Record<string, any>,
  TActions = any,
> {
  title?: string;
  data: T[];
  Component: React.ComponentType<MobileComponentType<T, TActions>>;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  totalItems?: number;
  pageNumber?: number;
  setPageNumber?: (page: number) => void;
  pageSize?: number;
  hasPagination?: boolean;
  className?: string;
  renderEmptyState?: () => React.ReactNode;
  emptyState?: TableEmptyStateConfig;
  hasFilter?: boolean;
  filteredEmptyTitle?: string;
  filteredEmptyDescription?: string;
  itemActions?: TActions;
  rowKey?: keyof T;
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Set<string>;
  onSelectionChange?: (keys: Set<string>) => void;
}

export function MobileList<T extends Record<string, any>>({
  title,
  data,
  Component,
  isLoading,
  isError,
  errorMessage,
  totalItems,
  pageNumber,
  setPageNumber,
  pageSize = 10,
  hasPagination = true,
  className,
  renderEmptyState,
  emptyState,
  hasFilter = false,
  filteredEmptyTitle = "داده‌ای یافت نشد",
  filteredEmptyDescription = "با فیلترهای فعلی نتیجه‌ای پیدا نشد.",
  itemActions,
  rowKey = "id" as keyof T,
  selectionMode = "none",
  selectedKeys,
  onSelectionChange,
}: IMobileListProps<T>) {
  const showIllustratedEmpty =
    !isLoading &&
    !isError &&
    data.length === 0 &&
    !hasFilter &&
    !!emptyState;

  if (showIllustratedEmpty) {
    return <TableIllustratedEmpty {...emptyState} className={className} />;
  }

  return (
    <div className={cn("gap-16x flex w-full flex-col", className)}>
      {isLoading && (
        <div className="py-3x flex justify-center">
          <Spinner size={100} />
        </div>
      )}

      {isError && !isLoading && (
        <div className="gap-2x py-8x body-base flex h-full w-full flex-col items-center justify-center text-red-500">
          {errorMessage ?? "خطایی رخ داده است"}
        </div>
      )}

      {!isLoading && !isError && data.length === 0 && (
        <>
          {renderEmptyState ? (
            renderEmptyState()
          ) : hasFilter ? (
            <EmptyStateDefault
              layout="inline"
              title={filteredEmptyTitle}
              description={filteredEmptyDescription}
            />
          ) : (
            <EmptyStateDefault />
          )}
        </>
      )}

      {!isLoading &&
        !isError &&
        !!(data.length > 0) &&
        data.map((item, index) => {
          const key = String(item[rowKey]);
          const isSelected = selectedKeys?.has(key) ?? false;

          return (
            <div
              key={key}
              className="animate-in fade-in slide-in-from-bottom-1 duration-300"
              style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
            >
              <Component
                item={item}
                index={index}
                itemActions={itemActions}
                isSelected={isSelected}
                onSelectionChange={
                  selectionMode === "none"
                    ? undefined
                    : (checked) => {
                        const nextKeys =
                          selectionMode === "single"
                            ? new Set<string>()
                            : new Set(selectedKeys);

                        if (checked) nextKeys.add(key);
                        else nextKeys.delete(key);

                        onSelectionChange?.(nextKeys);
                      }
                }
              />
            </div>
          );
        })}

      {pageNumber &&
        setPageNumber &&
        !isLoading &&
        !isError &&
        hasPagination && (
          <TablePagination
            title={title}
            totalItems={totalItems!}
            currentPage={pageNumber!}
            itemsPerPage={pageSize}
            onPageChange={setPageNumber!}
          />
        )}
    </div>
  );
}
