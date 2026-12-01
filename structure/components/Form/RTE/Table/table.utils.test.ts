import { describe, expect, it } from "vitest";
import {
  canMergeCells,
  cellsForColorScope,
  columnBoundary,
  createTableHtml,
  replaceTableControl,
  validDimension,
} from "./table.utils";
import { normalizeEditorValue } from "../normalizeEditorValue";

// Only the identity and section membership are needed for logical-grid operations.
const section = {};
const cell = (parent = section) =>
  ({ parentElement: { parentElement: parent } }) as HTMLTableCellElement;

describe("logical table selection", () => {
  const a = cell(),
    b = cell(),
    c = cell(),
    d = cell();
  const matrix = [
    [a, b],
    [c, d],
  ];
  it("allows a contiguous rectangle", () =>
    expect(canMergeCells(matrix, [a, b, c, d])).toBe(true));
  it("rejects diagonal selections that would swallow unselected cells", () =>
    expect(canMergeCells(matrix, [a, d])).toBe(false));
  it("rejects L-shaped selections", () =>
    expect(canMergeCells(matrix, [a, b, c])).toBe(false));
  it("rejects merging across header and body sections", () => {
    const header = cell({});
    expect(canMergeCells([[header], [a]], [header, a])).toBe(false);
  });
  it("counts every logical column occupied by a merged cell", () => {
    expect(columnBoundary([[a, a, b]], a, true)).toBe(2);
    expect(columnBoundary([[a, a, b]], b, false)).toBe(2);
  });
  it("finds cells positioned after a rowspan", () => {
    expect(
      columnBoundary(
        [
          [a, b],
          [a, c],
        ],
        c,
        false,
      ),
    ).toBe(1);
  });
  it("ignores a stale cell", () =>
    expect(columnBoundary(matrix, cell(), true)).toBe(-1));
  it("keeps only the selected cells for selection scope", () =>
    expect(cellsForColorScope(matrix, [a, d], "selection")).toEqual([a, d]));
  it("expands selection to every cell in the occupied rows", () =>
    expect(new Set(cellsForColorScope(matrix, [a], "rows"))).toEqual(
      new Set([a, b]),
    ));
  it("expands selection to every cell in the occupied columns", () =>
    expect(new Set(cellsForColorScope(matrix, [a, d], "columns"))).toEqual(
      new Set([a, b, c, d]),
    ));
  it("expands through merged cells on the formal matrix", () => {
    const merged = cell();
    const side = cell();
    const below = cell();
    expect(
      new Set(
        cellsForColorScope(
          [
            [merged, side],
            [merged, below],
          ],
          [side],
          "columns",
        ),
      ),
    ).toEqual(new Set([side, below]));
  });
});

describe("table content", () => {
  it("creates a semantic header within the requested total row count", () => {
    const html = createTableHtml({
      rows: 3,
      columns: 2,
      header: true,
      equalColumns: true,
    });
    expect(html.match(/<tr>/g)).toHaveLength(3);
    expect(html.match(/<th scope="col">/g)).toHaveLength(2);
    expect(html.match(/<td>/g)).toHaveLength(4);
    expect(html).toContain("<thead>");
    expect(html).not.toContain("style=");
  });
  it("adds the selected theme class and keeps custom without one", () => {
    expect(
      createTableHtml({
        rows: 2,
        columns: 2,
        header: true,
        equalColumns: false,
        theme: "zebra",
      }),
    ).toContain('class="rte-table rte-table-theme-zebra"');
    expect(
      createTableHtml({
        rows: 2,
        columns: 2,
        header: false,
        equalColumns: true,
        theme: "custom",
      }),
    ).toBe(
      '<table class="rte-table rte-table-equal"><tbody><tr><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td></tr></tbody></table>',
    );
  });
  it.each([0, -1, 1.5, 51, NaN, Infinity])(
    "rejects invalid row count %s",
    (rows) => {
      expect(() =>
        createTableHtml({
          rows,
          columns: 3,
          header: false,
          equalColumns: false,
        }),
      ).toThrow(RangeError);
    },
  );
  it("rejects an empty number field", () =>
    expect(validDimension("", 50)).toBe(false));
  it("preserves source and image buttons when replacing table controls", () => {
    expect(replaceTableControl("source,table,customImage")).toBe(
      "source,customTable,customImage",
    );
    expect(
      replaceTableControl([{ group: "insert", buttons: ["table", "source"] }]),
    ).toEqual([{ group: "insert", buttons: ["customTable", "source"] }]);
  });
  it.each([
    "<table><tbody><tr><td><br></td></tr></tbody></table>",
    '<p><img src="/image.png"></p>',
  ])("preserves content without text", (html) =>
    expect(normalizeEditorValue(html)).toBe(html),
  );
  it("normalizes an empty paragraph", () =>
    expect(normalizeEditorValue("<p>&nbsp;<br></p>")).toBe(""));
});
