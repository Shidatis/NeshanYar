import type { TableOptions } from "./types";

export const MAX_TABLE_ROWS = 50;
export const MAX_TABLE_COLUMNS = 20;
export const TABLE_CLASS = "rte-table";
export const EQUAL_COLUMNS_CLASS = "rte-table-equal";
export const DEFAULT_TABLE_OPTIONS: TableOptions = {
  rows: 3,
  columns: 3,
  header: true,
  equalColumns: true,
  theme: "soft",
};
