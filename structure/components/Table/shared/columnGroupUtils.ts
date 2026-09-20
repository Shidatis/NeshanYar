import { ColumnGroup, ShellColumn } from "../EditableTable/types";

export const resolveColumnGroup = <T>(
  column: ShellColumn<T>,
  columnGroups?: ColumnGroup[],
): ColumnGroup | undefined =>
  columnGroups?.find((group) => group.id === column.group);

export const buildGroupHeaderSpans = <T>(
  columns: ShellColumn<T>[],
  columnGroups?: ColumnGroup[],
) => {
  if (!columnGroups?.some((group) => group.title)) return null;

  type Span = { group?: ColumnGroup; colSpan: number; isUngrouped?: boolean };

  const spans: Span[] = [];
  let currentGroupId: string | undefined | null = null;
  let currentSpan = 0;

  const flush = () => {
    if (currentSpan === 0) return;
    spans.push({
      group: columnGroups?.find((g) => g.id === currentGroupId),
      colSpan: currentSpan,
      isUngrouped: !currentGroupId,
    });
    currentSpan = 0;
  };

  columns.forEach((col) => {
    const groupId = col.group ?? null;
    if (groupId !== currentGroupId) {
      flush();
      currentGroupId = groupId;
    }
    currentSpan += 1;
  });
  flush();

  return spans;
};
