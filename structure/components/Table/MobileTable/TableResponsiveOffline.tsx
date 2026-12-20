"use client";

import React, { useMemo, useState } from "react";
import { useSidebarStore } from "st/store/sidebar";
import { useBreakpoint } from "../hook/tableHook";
import { Table } from "../Table";
import {
  Breakpoint,
  ITableProps,
  MobileCardConfig,
} from "../types/Table.types";
import MobileConfigCard from "./MobileConfigCard";
import { resolveTableRowKey } from "../utils/tableUtils";
import { MobileList } from "./MobileList";

/** Tablet: sidebar open → mobile cards, collapsed → desktop table */
const TABLET_BREAKPOINTS: Breakpoint[] = ["md"];

export interface ITableResponsiveOfflineProps<T, TActions = unknown>
  extends Omit<ITableProps<T>, "isLoading" | "isError"> {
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

  isLoading?: boolean;
  isError?: boolean;

  /**
   * When true, `data` is treated as the full offline list and sliced by
   * pageNumber/pageSize. totalItems defaults to data.length.
   */
  paginateLocally?: boolean;
}

export function TableResponsiveOffline<
  T extends Record<string, any>,
  TActions = any,
>({
  title,
  data,
  MobileComponent,
  mobile,
  mobileActions,
  mobileBreakpoints = ["xs", "sm"],
  isLoading = false,
  isError = false,
  hasFilter = false,
  hasPagination = false,
  paginateLocally = false,
  pageNumber: controlledPageNumber,
  setPageNumber: controlledSetPageNumber,
  pageSize = 10,
  totalItems: controlledTotalItems,
  ...props
}: ITableResponsiveOfflineProps<T, TActions>) {
  const breakpoint = useBreakpoint();
  const sidebarCollapsed = useSidebarStore((s) => s.collapsed);

  const isPhone = mobileBreakpoints.includes(breakpoint);
  const isTablet = TABLET_BREAKPOINTS.includes(breakpoint);
  const useMobileLayout = isPhone || (isTablet && !sidebarCollapsed);

  const [uncontrolledPageNumber, setUncontrolledPageNumber] = useState(1);
  const pageNumber = controlledPageNumber ?? uncontrolledPageNumber;
  const setPageNumber = controlledSetPageNumber ?? setUncontrolledPageNumber;

  const totalItems = controlledTotalItems ?? data.length;

  const pageData = useMemo(() => {
    if (!paginateLocally || !hasPagination) return data;
    const start = (pageNumber - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, hasPagination, pageNumber, pageSize, paginateLocally]);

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
      data.forEach((row) => knownRows.set(resolveTableRowKey(row, rowKey), row));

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
        data={pageData}
        Component={ResolvedMobileComponent}
        itemActions={mobileActions}
        isLoading={isLoading}
        isError={isError}
        errorMessage={props.errorMessage}
        onRefetch={props.onRefetch}
        totalItems={totalItems}
        pageNumber={pageNumber}
        setPageNumber={setPageNumber}
        pageSize={pageSize}
        hasPagination={hasPagination}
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
      data={pageData}
      isLoading={isLoading}
      isError={isError}
      hasPagination={hasPagination}
      pageNumber={pageNumber}
      pageSize={pageSize}
      setPageNumber={setPageNumber}
      totalItems={totalItems}
      hasFilter={hasFilter}
      {...props}
    />
  );
}
