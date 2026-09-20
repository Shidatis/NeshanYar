export {
  EditableTableResponsive,
  useEditableTable,
} from "./EditableTableResponsive";

export type {
  ColumnGroup,
  ShellColumn,
  EditRowFormProps,
  EditableTableResponsiveProps,
  EditableContextValue,
  ShellCellContext,
  EditableTableMode,
} from "./types";

export { EditableTableProvider } from "./EditableContext";
export { ViewRow } from "./ViewRow";
export {
  TableGrid,
  TableGridHeader,
  TableGridGroupHeader,
  TableGridBody,
  TableGridRow,
  TableGridCell,
  TableGridEmptyRow,
} from "../shared/TableGrid";

export { resolveColumnGroup, buildGroupHeaderSpans } from "../shared/columnGroupUtils";
