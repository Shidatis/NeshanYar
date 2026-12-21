import { ITableProps } from "./types/Table.types";
import { Table } from "./Table";
import { getNestedValue } from "st/utils/utils";
import { useListContainer } from "st/components/ListContainer";

interface ITableAdapterProps<T> extends Omit<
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
}

const TableAdapter = <T extends Record<string, any>>({
  datakey,
  totalItemsKey = "data.pagination.totalItems",
  ...props
}: ITableAdapterProps<T>) => {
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
    refetch,
  } = useListContainer();

  const extractedData = datakey
    ? getNestedValue(data, datakey)
    : data?.items || data || [];

  const totalItems: number | null = totalItemsKey
    ? getNestedValue(data, totalItemsKey)
    : null;

  if (hasPagination && !totalItemsKey) throw Error("missing totalItemsKey");

  return (
    <Table
      data={Array.isArray(extractedData) ? extractedData : []}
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
      onRefetch={props.onRefetch ?? refetch}
    />
  );
};

export default TableAdapter;
