import {
  EQUAL_COLUMNS_CLASS,
  MAX_TABLE_COLUMNS,
  MAX_TABLE_ROWS,
  TABLE_CLASS,
} from "./table.constants";
import { themeClassName, type TableThemeId } from "./table.themes";
import type { TableOptions } from "./types";

export function validDimension(value: unknown, maximum: number): boolean {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= maximum;
}

export function createTableHtml(
  options: TableOptions,
  cellHtml = "<br>",
): string {
  const { rows, columns, header, equalColumns, theme = "custom" } = options;
  if (
    !validDimension(rows, MAX_TABLE_ROWS) ||
    !validDimension(columns, MAX_TABLE_COLUMNS)
  ) {
    throw new RangeError("Invalid table dimensions");
  }
  const row = (heading: boolean) =>
    `<tr>${Array.from({ length: columns }, () =>
      heading
        ? `<th scope="col">${cellHtml}</th>`
        : `<td>${cellHtml}</td>`,
    ).join("")}</tr>`;
  const themeClass = themeClassName(theme as TableThemeId);
  const className = [
    TABLE_CLASS,
    equalColumns ? EQUAL_COLUMNS_CLASS : null,
    themeClass,
  ]
    .filter(Boolean)
    .join(" ");
  return `<table class="${className}">${
    header ? `<thead>${row(true)}</thead>` : ""
  }<tbody>${Array.from({ length: rows - (header ? 1 : 0) }, () => row(false)).join("")}</tbody></table>`;
}

export function cellFromNode(
  node: Node | null,
  root: HTMLElement,
): HTMLTableCellElement | null {
  const element =
    node?.nodeType === 1 ? (node as Element) : node?.parentElement;
  const cell = element?.closest<HTMLTableCellElement>("td,th") ?? null;
  return cell && root.contains(cell) ? cell : null;
}

/** Jodit also supports disjoint selections; merging those would swallow unselected content. */
export function canMergeCells(
  matrix: HTMLTableCellElement[][],
  cells: HTMLTableCellElement[],
): boolean {
  if (
    cells.length < 2 ||
    new Set(cells.map((cell) => cell.parentElement?.parentElement)).size !== 1
  )
    return false;
  const selected = new Set(cells);
  const points = matrix.flatMap((row, r) =>
    row.flatMap((cell, c) => (selected.has(cell) ? [[r, c]] : [])),
  );
  if (!points.length) return false;
  const rows = points.map(([r]) => r),
    columns = points.map(([, c]) => c);
  for (let r = Math.min(...rows); r <= Math.max(...rows); r++) {
    for (let c = Math.min(...columns); c <= Math.max(...columns); c++) {
      if (!selected.has(matrix[r]?.[c])) return false;
    }
  }
  return true;
}

export type ColorSelectionScope = "selection" | "rows" | "columns";

/** Expand a cell selection to whole rows or columns on the formal matrix. */
export function cellsForColorScope(
  matrix: HTMLTableCellElement[][],
  cells: HTMLTableCellElement[],
  scope: ColorSelectionScope,
): HTMLTableCellElement[] {
  const selected = [...new Set(cells)];
  if (scope === "selection" || !selected.length) return selected;
  const selectedSet = new Set(selected);
  const indices = new Set<number>();
  matrix.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      if (!selectedSet.has(cell)) return;
      indices.add(scope === "rows" ? rowIndex : columnIndex);
    });
  });
  if (!indices.size) return selected;
  const expanded = new Set<HTMLTableCellElement>();
  matrix.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      if (indices.has(scope === "rows" ? rowIndex : columnIndex))
        expanded.add(cell);
    });
  });
  return [...expanded];
}

export function columnBoundary(
  matrix: HTMLTableCellElement[][],
  cell: HTMLTableCellElement,
  after: boolean,
): number {
  const row = matrix.find((row) => row.includes(cell));
  if (!row) return -1;
  return after ? row.lastIndexOf(cell) + 1 : row.indexOf(cell);
}

/** The bundled appendColumn indexes physical cells and misplaces columns after merged cells. */
export function insertColumn(
  table: HTMLTableElement,
  matrix: HTMLTableCellElement[][],
  boundary: number,
) {
  if (boundary < 0) return;
  const expanded = new Set<HTMLTableCellElement>();
  Array.from(table.rows).forEach((row, rowIndex) => {
    const cells = matrix[rowIndex] ?? [];
    const left = cells[boundary - 1],
      right = cells[boundary];
    if (left && left === right) {
      if (!expanded.has(left)) {
        left.colSpan += 1;
        expanded.add(left);
      }
      return;
    }
    const cell = table.ownerDocument.createElement(
      row.parentElement?.tagName === "THEAD" ? "th" : "td",
    );
    if (cell.tagName === "TH") cell.scope = "col";
    cell.appendChild(table.ownerDocument.createElement("br"));
    const next = cells
      .slice(boundary)
      .find((candidate) => candidate.parentElement === row);
    row.insertBefore(cell, next ?? null);
  });
}

/** Fully unmerge against the original logical grid. Jodit's split commands only bisect a cell. */
export function splitMergedCells(
  table: HTMLTableElement,
  matrix: HTMLTableCellElement[][],
  cells: HTMLTableCellElement[],
) {
  const selected = new Set(
    cells.filter((cell) => cell.colSpan > 1 || cell.rowSpan > 1),
  );
  const seen = new Set<HTMLTableCellElement>();
  // Jodit's merge may remove rows left without physical cells.
  while (selected.size && table.rows.length < matrix.length) {
    const lastRow = table.rows[table.rows.length - 1];
    if (!lastRow?.parentElement) break;
    lastRow.parentElement.appendChild(table.ownerDocument.createElement("tr"));
  }
  matrix.forEach((row, rowIndex) => {
    const physicalRow = table.rows[rowIndex];
    if (!physicalRow) return;
    row.forEach((cell, column) => {
      if (!selected.has(cell)) return;
      if (!seen.has(cell)) {
        seen.add(cell);
        cell.removeAttribute("rowspan");
        cell.removeAttribute("colspan");
        return;
      }
      const replacement = table.ownerDocument.createElement(
        physicalRow.parentElement?.tagName === "THEAD" ? "th" : "td",
      );
      if (replacement.tagName === "TH") replacement.scope = "col";
      replacement.appendChild(table.ownerDocument.createElement("br"));
      const next = row
        .slice(column + 1)
        .find(
          (candidate) =>
            candidate !== cell && candidate.parentElement === physicalRow,
        );
      physicalRow.insertBefore(replacement, next ?? null);
    });
  });
}

/** Jodit's appendColumn creates td even inside thead. Repair only the header cells. */
export function ensureHeaderCells(table: HTMLTableElement) {
  if (!table.tHead) return;
  Array.from(table.tHead.rows).forEach((row) =>
    Array.from(row.cells).forEach((cell) => {
      if (cell.tagName === "TH") return;
      const heading = table.ownerDocument.createElement("th");
      Array.from(cell.attributes).forEach((attribute) =>
        heading.setAttribute(attribute.name, attribute.value),
      );
      heading.scope = "col";
      while (cell.firstChild) heading.appendChild(cell.firstChild);
      cell.replaceWith(heading);
    }),
  );
}

export function hasHeaderRow(table: HTMLTableElement): boolean {
  return !!table.tHead?.rows.length;
}

/** Insert a row without shortening existing rowspans, unlike the bundled clone-row implementation. */
export function insertRow(
  table: HTMLTableElement,
  matrix: HTMLTableCellElement[][],
  anchor: HTMLTableRowElement,
  after: boolean,
) {
  const boundary = anchor.rowIndex + (after ? 1 : 0);
  const row = table.ownerDocument.createElement("tr");
  if (
    after &&
    anchor.parentElement === table.tHead &&
    !anchor.nextElementSibling
  ) {
    const body = table.tBodies[0] ?? table.createTBody();
    body.insertBefore(row, body.firstChild);
  } else if (after) anchor.after(row);
  else anchor.before(row);
  const above = matrix[boundary - 1] ?? [],
    below = matrix[boundary] ?? [];
  const expanded = new Set<HTMLTableCellElement>();
  const columns = Math.max(...matrix.map((cells) => cells.length));
  for (let column = 0; column < columns; column++) {
    const cell = above[column];
    if (
      cell &&
      cell === below[column] &&
      cell.parentElement?.parentElement === row.parentElement
    ) {
      if (!expanded.has(cell)) {
        cell.rowSpan += 1;
        expanded.add(cell);
      }
    } else {
      const newCell = table.ownerDocument.createElement(
        row.parentElement === table.tHead ? "th" : "td",
      );
      if (newCell.tagName === "TH") newCell.scope = "col";
      newCell.appendChild(table.ownerDocument.createElement("br"));
      row.appendChild(newCell);
    }
  }
}

export function canToggleHeaderRow(table: HTMLTableElement): boolean {
  return (
    hasHeaderRow(table) ||
    (!!table.rows[0] &&
      Array.from(table.rows[0].cells).every((cell) => cell.rowSpan === 1))
  );
}

/** The bundled Jodit has no header-row command. Keep content and attributes when changing sections. */
export function toggleHeaderRow(
  table: HTMLTableElement,
): Map<HTMLTableCellElement, HTMLTableCellElement> {
  const replacements = new Map<HTMLTableCellElement, HTMLTableCellElement>();
  if (!canToggleHeaderRow(table)) return replacements;
  const removing = hasHeaderRow(table);
  const rows = removing ? Array.from(table.tHead!.rows) : [table.rows[0]];
  const destination = removing
    ? (table.tBodies[0] ?? table.createTBody())
    : table.createTHead();
  const before = destination.firstChild;
  rows.forEach((row) => {
    Array.from(row.cells).forEach((cell) => {
      const replacement = table.ownerDocument.createElement(
        removing ? "td" : "th",
      );
      Array.from(cell.attributes).forEach((attribute) =>
        replacement.setAttribute(attribute.name, attribute.value),
      );
      if (removing) replacement.removeAttribute("scope");
      else replacement.scope = "col";
      while (cell.firstChild) replacement.appendChild(cell.firstChild);
      cell.replaceWith(replacement);
      replacements.set(cell, replacement);
    });
    destination.insertBefore(row, before);
  });
  if (removing) table.tHead?.remove();
  return replacements;
}

export function replaceTableControl<T>(buttons: T): T {
  if (typeof buttons === "string")
    return buttons.replace(/(^|[,\s])table(?=$|[,\s])/g, "$1customTable") as T;
  if (Array.isArray(buttons))
    return buttons.map((button) => replaceTableControl(button)) as T;
  if (buttons && typeof buttons === "object") {
    const control = buttons as Record<string, unknown>;
    return {
      ...control,
      ...(control.name === "table" ? { name: "customTable" } : {}),
      ...("buttons" in control
        ? { buttons: replaceTableControl(control.buttons) }
        : {}),
    } as T;
  }
  return buttons;
}

export function setEqualColumns(table: HTMLTableElement, enabled: boolean) {
  table.classList.add(TABLE_CLASS);
  table.classList.toggle(EQUAL_COLUMNS_CLASS, enabled);
  table.style.removeProperty("table-layout");
  if (enabled) {
    // Explicit widths from prior resizing otherwise override the equal-width layout.
    table.querySelectorAll<HTMLElement>("col,th,td").forEach((element) => {
      if (element.closest("table") !== table) return;
      element.removeAttribute("width");
      element.style.removeProperty("width");
    });
  }
}
