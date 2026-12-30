import React, { useContext, useMemo } from "react";
import { MobileList } from "./MobileList";
import { getNestedValue } from "st/utils/utils";
import {
  Breakpoint,
  ITableProps,
  MobileCardConfig,
} from "../types/Table.types";
import { useBreakpoint } from "../hook/tableHook";
import { Table } from "../Table";
import {
  InfiniteListContext,
  ListContainerContext,
} from "st/components/ListContainer";
import { useSidebarStore } from "st/store/sidebar";
import MobileConfigCard from "./MobileConfigCard";
import { resolveTableRowKey } from "../utils/tableUtils";
import { LoadMoreTrigger } from "../TableRelated/LoadMoreTrigger";
import LoadingSpinner from "st/components/LoadingSpinner";

/** Tablet: sidebar open → mobile cards, collapsed → desktop table */
const TABLET_BREAKPOINTS: Breakpoint[] = ["md"];

interface ITableResponsiveProps<T, TActions = unknown> extends Omit<
  ITableProps<T>,
  | "data"
  | "isLoading"
  | "isError"
  | "pageNumber"
  | "setPageNumber"
  | "totalItems"
  | "hasPagination"
  | "sortBy"
  | "sortAscending"
  | "setSorting"
> {
  datakey?: string;
  totalItemsKey?: string;
  title?: string;

  MobileComponent?: React.ComponentType<
    {
      item: T;
      index: number;
      isSelected?: boolean;
      onSelectionChange?: (isSelected: boolean) => void;
    } & TActions
  >;

  /** Config-driven mobile card; used when MobileComponent is not provided */
  mobile?: MobileCardConfig<T>;

  mobileActions?: TActions;
  mobileBreakpoints?: Breakpoint[];
  showPagination?: boolean;
}

export function TableResponsive<T extends Record<string, any>, TActions = any>({
  title,
  datakey = "data.items",
  totalItemsKey = "data.total",
  MobileComponent,
  mobile,
  mobileActions,
  mobileBreakpoints = ["xs", "sm"],
  showPagination = true,
  ...props
}: ITableResponsiveProps<T, TActions>) {
  const breakpoint = useBreakpoint();
  const sidebarCollapsed = useSidebarStore((s) => s.collapsed);

  const isPhone = mobileBreakpoints.includes(breakpoint);
  const isTablet = TABLET_BREAKPOINTS.includes(breakpoint);
  const useMobileLayout = isPhone || (isTablet && !sidebarCollapsed);

  const list = useContext(ListContainerContext);
  const infinite = useContext(InfiniteListContext);

  if (!list && !infinite) {
    throw new Error(
      "TableResponsive must be used within ListContainer or InfiniteListContainer",
    );
  }

  const isInfinite = !!infinite;
  const data = infinite?.data ?? list?.data;
  const isLoading = infinite?.isLoading ?? list?.isLoading ?? false;
  const isError = infinite?.isError ?? list?.isError ?? false;
  const pageNumber = list?.pageNumber;
  const setPageNumber = list?.setPageNumber;
  const pageSize = infinite?.pageSize ?? list?.pageSize ?? 8;
  const hasPagination = isInfinite ? false : (list?.hasPagination ?? false);
  const sortBy = infinite?.sortBy ?? list?.sortBy;
  const sortAscending = infinite?.sortAscending ?? list?.sortAscending ?? false;
  const setSorting = infinite?.setSorting ?? list?.setSorting;
  const hasFilter = infinite?.hasFilter ?? list?.hasFilter ?? false;
  const refetch = infinite?.refetch ?? list?.refetch;
  const hasNextPage = infinite?.hasNextPage ?? false;
  const isFetchingNextPage = infinite?.isFetchingNextPage ?? false;
  const fetchNextPage = infinite?.fetchNextPage;

  const extractedData = useMemo(() => {
    if (isInfinite) {
      return Array.isArray(data) ? data : [];
    }

    const raw = datakey
      ? getNestedValue(data, datakey)
      : data?.items || data || [];
    return Array.isArray(raw) ? raw : [];
  }, [data, datakey, isInfinite]);

  const totalItems: number | null =
    !isInfinite && totalItemsKey ? getNestedValue(data, totalItemsKey) : null;

  if (hasPagination && !totalItemsKey) throw Error("missing totalItemsKey");

  const rowKey = props.rowKey ?? "id";
  const mobileSelectedKeys =
    props.selectedKeys ??
    new Set(
      props.fullData?.map((row) => resolveTableRowKey(row, rowKey)) ?? [],
    );

  const handleMobileSelectionChange = (keys: Set<string>) => {
    props.onSelectionChange?.(keys);

    if (props.onFullDataChange) {
      const knownRows = new Map<string, T>();
      props.fullData?.forEach((row) =>
        knownRows.set(resolveTableRowKey(row, rowKey), row),
      );
      extractedData.forEach((row) =>
        knownRows.set(resolveTableRowKey(row, rowKey), row),
      );

      props.onFullDataChange(
        Array.from(keys)
          .map((key) => knownRows.get(key))
          .filter((row): row is T => !!row),
      );
    }
  };

  const ConfigMobileComponent = useMemo(() => {
    if (!mobile) return null;

    return function MobileCardFromConfig({
      item,
      index,
      isSelected,
      onSelectionChange,
    }: {
      item: T;
      index: number;
      itemActions?: TActions;
      isSelected?: boolean;
      onSelectionChange?: (isSelected: boolean) => void;
    }) {
      return (
        <MobileConfigCard
          item={item}
          index={index}
          config={mobile}
          isSelected={isSelected}
          onSelectionChange={onSelectionChange}
        />
      );
    };
  }, [mobile]);

  const ResolvedMobileComponent =
    MobileComponent ?? ConfigMobileComponent ?? undefined;

  const infiniteFooter =
    isInfinite && !isLoading && !isError && extractedData.length > 0 ? (
      <>
        {hasNextPage && fetchNextPage ? (
          <LoadMoreTrigger
            key={extractedData.length}
            onVisible={fetchNextPage}
          />
        ) : null}
        {isFetchingNextPage ? (
          <LoadingSpinner fullPage={false} className="py-12x" />
        ) : null}
      </>
    ) : null;

  if (useMobileLayout && ResolvedMobileComponent) {
    return (
      <>
        <MobileList
          title={title}
          data={extractedData}
          Component={ResolvedMobileComponent}
          itemActions={mobileActions}
          isLoading={isLoading}
          isError={isError}
          errorMessage={props.errorMessage}
          onRefetch={props.onRefetch ?? refetch}
          totalItems={totalItems}
          pageNumber={pageNumber}
          setPageNumber={setPageNumber}
          pageSize={pageSize}
          hasPagination={showPagination && hasPagination}
          paginationPlacement={props.paginationPlacement}
          className={props.className}
          rowKey={rowKey}
          selectionMode={props.selectionMode}
          selectedKeys={mobileSelectedKeys}
          onSelectionChange={handleMobileSelectionChange}
          emptyState={props.emptyState}
          hasFilter={hasFilter}
          filteredEmptyTitle={props.filteredEmptyTitle}
          filteredEmptyDescription={props.filteredEmptyDescription}
          renderEmptyState={
            props.renderEmptyState
              ? () => props.renderEmptyState!({} as any)
              : undefined
          }
        />
        {infiniteFooter}
      </>
    );
  }

  return (
    <>
      <Table
        title={title}
        data={extractedData}
        isLoading={isLoading}
        isError={isError}
        hasPagination={showPagination && hasPagination}
        pageNumber={pageNumber}
        pageSize={pageSize}
        setPageNumber={setPageNumber}
        totalItems={totalItems}
        sortBy={sortBy}
        sortAscending={sortAscending}
        setSorting={setSorting}
        hasFilter={hasFilter}
        {...props}
        onRefetch={props.onRefetch ?? refetch}
      />
      {infiniteFooter}
    </>
  );
}
