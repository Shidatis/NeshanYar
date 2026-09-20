import React, { useMemo } from "react";
import { MobileList } from "./MobileList";
import { getNestedValue } from "st/utils/utils";
import { Breakpoint, ITableProps } from "../types/Table.types";
import { useBreakpoint } from "../hook/tableHook";
import { Table } from "../Table";
import { useListContainer } from "st/components/ListContainer";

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

  mobileActions?: TActions;
  mobileBreakpoints?: Breakpoint[];
}

export function TableResponsive<T extends Record<string, any>, TActions = any>({
  title,
  datakey = "data.items",
  totalItemsKey = "data.total",
  MobileComponent,
  mobileActions,
  mobileBreakpoints = ["xs", "sm"],
  ...props
}: ITableResponsiveProps<T, TActions>) {
  const breakpoint = useBreakpoint();
  const isMobile = mobileBreakpoints.includes(breakpoint);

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

  const rowKey = props.rowKey ?? ("id" as keyof T);
  const mobileSelectedKeys =
    props.selectedKeys ??
    new Set(props.fullData?.map((row) => String(row[rowKey])) ?? []);

  const handleMobileSelectionChange = (keys: Set<string>) => {
    props.onSelectionChange?.(keys);

    if (props.onFullDataChange) {
      const knownRows = new Map<string, T>();
      props.fullData?.forEach((row) => knownRows.set(String(row[rowKey]), row));
      extractedData.forEach((row) => knownRows.set(String(row[rowKey]), row));

      props.onFullDataChange(
        Array.from(keys)
          .map((key) => knownRows.get(key))
          .filter((row): row is T => !!row),
      );
    }
  };

  if (isMobile && MobileComponent) {
    return (
      <MobileList
        title={title}
        data={extractedData}
        Component={MobileComponent}
        itemActions={mobileActions}
        isLoading={isLoading}
        isError={isError}
        errorMessage={props.errorMessage}
        totalItems={totalItems}
        pageNumber={pageNumber}
        setPageNumber={setPageNumber}
        pageSize={pageSize}
        hasPagination={hasPagination}
        rowKey={rowKey}
        selectionMode={props.selectionMode}
        selectedKeys={mobileSelectedKeys}
        onSelectionChange={handleMobileSelectionChange}
      />
    );
  }

  return (
    <Table
      title={title}
      data={extractedData}
      isLoading={isLoading}
      isError={isError}
      hasPagination={hasPagination}
      pageNumber={pageNumber}
      pageSize={pageSize}
      setPageNumber={setPageNumber}
      totalItems={totalItems}
      sortBy={sortBy}
      sortAscending={sortAscending}
      setSorting={setSorting}
      {...props}
    />
  );
}
