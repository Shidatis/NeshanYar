export interface TableOptions {
  rows: number;
  columns: number;
  header: boolean;
  equalColumns: boolean;
}

export type TableAction =
  | "tableaddrowbefore"
  | "tableaddrowafter"
  | "tablebinrow"
  | "tableaddcolumnbefore"
  | "tableaddcolumnafter"
  | "tablebincolumn"
  | "tablemerge"
  | "split"
  | "tableheaderrow"
  | "equalColumns"
  | "roundedCorners"
  | "squareCorners"
  | "tablebin"
  | "justifyright"
  | "justifycenter"
  | "justifyleft"
  | "top"
  | "middle"
  | "bottom"
  | "background"
  | "backgroundRows"
  | "backgroundColumns"
  | "textColor"
  | "textColorRows"
  | "textColorColumns"
  | "borderColor";

export interface TableContext {
  table: HTMLTableElement;
  cell: HTMLTableCellElement;
  cells: HTMLTableCellElement[];
  top: number;
  left: number;
  width: number;
  bottom: number;
  end: number;
  rtl: boolean;
  showRowQuick: boolean;
  showColumnQuick: boolean;
  header: boolean;
  equalColumns: boolean;
  canHeader: boolean;
  canMerge: boolean;
  canSplit: boolean;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
}
