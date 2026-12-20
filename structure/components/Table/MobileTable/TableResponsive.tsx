import React, { useMemo } from "react";
import { MobileList } from "./MobileList";
import { getNestedValue } from "st/utils/utils";
import {
  Breakpoint,
  ITableProps,
  MobileCardConfig,
} from "../types/Table.types";
import { useBreakpoint } from "../hook/tableHook";
import { Table } from "../Table";
import { useListContainer } from "st/components/ListContainer";
import { useSidebarStore } from "st/store/sidebar";
import MobileConfigCard from "./MobileConfigCard";
import { resolveTableRowKey } from "../utils/tableUtils";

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

  const {
    data,
    isLoading,
    isError,
    pageNumber,
    setPageNumber,
    pageSize,
    hasPagination,
    sortBy,
    sortAscending,
    setSorting,
    hasFilter,
    refetch,
  } = useListContainer();

  const extractedData = useMemo(() => {
    const raw = datakey
      ? getNestedValue(data, datakey)
      : data?.items || data || [];
    return Array.isArray(raw) ? raw : [];
  }, [data, datakey]);

  const totalItems: number | null = totalItemsKey
    ? getNestedValue(data, totalItemsKey)
    : null;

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

  if (useMobileLayout && ResolvedMobileComponent) {
    return (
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
    );
  }

  return (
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
  );
}
