"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { IJodit } from "jodit/esm/types/jodit";
import type { Table } from "jodit/esm/modules/table/table";
import { useModalRef } from "st/hooks/ModalRef";
import { EQUAL_COLUMNS_CLASS } from "./table.constants";
import {
  applyTableTheme,
  isTableThemeId,
  readTableTheme,
} from "./table.themes";
import {
  canMergeCells,
  canToggleHeaderRow,
  cellsForColorScope,
  hasHeaderRow,
  toggleHeaderRow,
  cellFromNode,
  columnBoundary,
  insertColumn,
  insertRow,
  createTableHtml,
  ensureHeaderCells,
  setEqualColumns,
  splitMergedCells,
  type ColorSelectionScope,
} from "./table.utils";
import type { TableAction, TableContext, TableOptions } from "./types";

const colorScopeFromAction = (
  action: TableAction,
): ColorSelectionScope | null => {
  if (action === "background" || action === "textColor") return "selection";
  if (action === "backgroundRows" || action === "textColorRows") return "rows";
  if (action === "backgroundColumns" || action === "textColorColumns")
    return "columns";
  return null;
};

type BundledTable = Pick<
  Table,
  | "getAllSelectedCells"
  | "addSelection"
  | "removeSelection"
  | "formalMatrix"
  | "formalCoordinate"
  | "removeColumn"
  | "appendRow"
>;
const tableModule = (editor: IJodit): BundledTable =>
  editor.getInstance<Table>("Table", editor.o);
const editable = (editor: IJodit | null): editor is IJodit =>
  !!editor &&
  !editor.isInDestruct &&
  !editor.o.readonly &&
  editor.getRealMode() === 1;

export function useRteTable() {
  const [editor, setEditor] = useState<IJodit | null>(null);
  const editorRef = useRef<IJodit | null>(null);
  const [context, setContext] = useState<TableContext | null>(null);
  const current = useRef<TableContext | null>(null);
  const range = useRef<Range | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const modalRef = useModalRef();
  const deleteRef = useModalRef();
  const modalActive = useRef(false);
  const menuActive = useRef(false);
  const savedInsertion = useRef<IJodit | null>(null);
  const refresh = useRef<() => void>(() => {});
  const deferred = useRef<ReturnType<typeof setTimeout> | null>(null);

  const bindEditor = useCallback((instance: IJodit) => {
    editorRef.current = instance;
    setEditor(instance);
  }, []);

  useEffect(() => {
    if (!editor || editor.isInDestruct) return;
    let frame = 0;
    let stopped = false;
    let observed: HTMLTableElement | null = null;
    const update = () => {
      frame = 0;
      if (stopped || !editable(editor)) {
        setContext(null);
        return;
      }
      const interacting =
        modalActive.current ||
        menuActive.current ||
        overlayRef.current?.contains(editor.od.activeElement);
      const focused = editor.od.activeElement;
      if (!interacting && focused && !editor.container.contains(focused)) {
        setContext(null);
        return;
      }
      const tableApi = tableModule(editor);
      const selection = editor.s.sel;
      const caret = cellFromNode(selection?.anchorNode ?? null, editor.editor);
      const marked = tableApi
        .getAllSelectedCells()
        .filter((cell) => editor.editor.contains(cell));
      // Drag selection can deliberately remove the native range.
      const cell = interacting
        ? current.current?.cell
        : (caret ?? (selection?.rangeCount === 0 ? marked[0] : null));
      const table = cell?.closest<HTMLTableElement>("table");
      if (!cell || !table || !editor.editor.contains(table)) {
        setContext(null);
        current.current = null;
        return;
      }
      if (
        !interacting &&
        selection?.rangeCount &&
        editor.editor.contains(selection.getRangeAt(0).startContainer)
      )
        range.current = selection.getRangeAt(0).cloneRange();
      const cells = (
        interacting ? (current.current?.cells ?? []) : marked
      ).filter((candidate) => candidate.closest("table") === table);
      if (!cells.length) cells.push(cell);
      const bounds = table.getBoundingClientRect();
      const editorBounds = editor.editor.getBoundingClientRect();
      const workplace = editor.workplace.getBoundingClientRect();
      const area = {
        top: Math.max(editorBounds.top, workplace.top, 0),
        bottom: Math.min(
          editorBounds.bottom,
          workplace.bottom,
          editor.ow.innerHeight,
        ),
        left: Math.max(editorBounds.left, workplace.left),
        right: Math.min(editorBounds.right, workplace.right),
      };
      if (
        bounds.bottom <= area.top ||
        bounds.top >= area.bottom ||
        bounds.right <= area.left ||
        bounds.left >= area.right
      ) {
        setContext(null);
        return;
      }
      // Viewport coords — overlay is position:fixed on document.body so the
      // editor wrapper can use overflow:hidden for rounded corners.
      const left = Math.max(bounds.left, area.left, 0);
      const right = Math.min(bounds.right, area.right, editor.ow.innerWidth);
      const rtl = editor.ow.getComputedStyle(table).direction === "rtl";
      const next: TableContext = {
        table,
        cell,
        cells,
        left,
        width: Math.max(0, right - left),
        top: Math.max(
          bounds.top,
          area.top,
          (toolbarRef.current?.offsetHeight ?? 48) + 8,
        ),
        bottom: Math.min(bounds.bottom, area.bottom),
        end: rtl ? left + 14 : right - 14,
        rtl,
        showRowQuick: bounds.bottom <= area.bottom,
        showColumnQuick: rtl
          ? bounds.left >= area.left
          : bounds.right <= area.right,
        header: hasHeaderRow(table),
        canHeader: canToggleHeaderRow(table),
        backgroundColor: editor.ow.getComputedStyle(cell).backgroundColor,
        textColor: editor.ow.getComputedStyle(cell).color,
        borderColor: table.matches(".rte-table-rounded")
          ? (table.style.getPropertyValue("--rte-border-color") ||
            editor.ow.getComputedStyle(table).borderTopColor)
          : table.matches(".rte-table-border")
            ? (table.style.getPropertyValue("--rte-border-color") ||
              editor.ow.getComputedStyle(cell).borderTopColor)
            : editor.ow.getComputedStyle(cell).borderTopColor,
        equalColumns: table.classList.contains(EQUAL_COLUMNS_CLASS),
        canMerge: canMergeCells(tableApi.formalMatrix(table), cells),
        canSplit: cells.some((cell) => cell.colSpan > 1 || cell.rowSpan > 1),
        theme: readTableTheme(table),
      };
      current.current = next;
      setContext(next);
      if (observed !== table) {
        if (observed) resize.unobserve(observed);
        observed = table;
        resize.observe(table);
      }
    };
    const schedule = () => {
      if (!stopped && !frame) frame = editor.ow.requestAnimationFrame(update);
    };
    refresh.current = schedule;
    const resize = new ResizeObserver(schedule);
    resize.observe(editor.container);
    resize.observe(editor.editor);
    const mutations = new MutationObserver(schedule);
    mutations.observe(editor.editor, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    const keys = (event: KeyboardEvent) => {
      if (event.altKey && event.key === "F10" && current.current) {
        event.preventDefault();
        toolbarRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
      }
    };
    editor.od.addEventListener("selectionchange", schedule);
    editor.od.addEventListener("focusin", schedule);
    editor.od.addEventListener("pointerup", schedule);
    editor.ow.addEventListener("scroll", schedule, true);
    editor.ow.addEventListener("resize", schedule);
    editor.editor.addEventListener("keydown", keys);
    editor.e.on(
      "change.rteTable afterCommand.rteTable afterSetMode.rteTable keyup.rteTable mouseup.rteTable",
      schedule,
    );
    const cleanup = () => {
      if (stopped) return;
      stopped = true;
      editor.ow.cancelAnimationFrame(frame);
      resize.disconnect();
      mutations.disconnect();
      editor.od.removeEventListener("selectionchange", schedule);
      editor.od.removeEventListener("focusin", schedule);
      editor.od.removeEventListener("pointerup", schedule);
      editor.ow.removeEventListener("scroll", schedule, true);
      editor.ow.removeEventListener("resize", schedule);
      editor.editor.removeEventListener("keydown", keys);
      editor.e.off(".rteTable");
      refresh.current = () => {};
      current.current = null;
      range.current = null;
      if (deferred.current) clearTimeout(deferred.current);
    };
    editor.e.on("beforeDestruct.rteTable", cleanup);
    schedule();
    return cleanup;
  }, [editor]);

  const openTable = useCallback(() => {
    const instance = editorRef.current;
    if (!editable(instance)) return;
    instance.s.save();
    savedInsertion.current = instance;
    modalActive.current = true;
    modalRef.current.open();
  }, [modalRef]);

  const finishInsertion = useCallback((options?: TableOptions) => {
    const instance = savedInsertion.current;
    savedInsertion.current = null;
    // Let the modal finish restoring focus before returning focus to the saved caret.
    deferred.current = setTimeout(() => {
      modalActive.current = false;
      if (!instance || instance.isInDestruct) return;
      instance.s.focus();
      instance.s.restore();
      if (options && editable(instance)) {
        const table = instance.createInside.fromHTML(createTableHtml(options));
        instance.s.insertNode(table);
        const first = table.querySelector("th,td");
        if (first) instance.s.setCursorIn(first, true);
        instance.synchronizeValues();
      }
      refresh.current();
    }, 0);
  }, []);

  const restore = useCallback(
    (cells?: HTMLTableCellElement[], focusEditor = true) => {
      const instance = editorRef.current;
      const active = current.current;
      if (
        !editable(instance) ||
        !active ||
        !instance.editor.contains(active.table)
      )
        return null;
      const selected = (cells ?? active.cells).filter((cell) =>
        instance.editor.contains(cell),
      );
      if (!selected.length) return null;
      if (focusEditor) {
        instance.s.focus();
        const savedRange = range.current;
        if (
          !cells &&
          savedRange &&
          instance.editor.contains(savedRange.startContainer) &&
          instance.editor.contains(savedRange.endContainer)
        )
          instance.s.selectRange(savedRange);
        else instance.s.setCursorIn(selected[0], true);
      }
      const tableApi = tableModule(instance);
      tableApi
        .getAllSelectedCells()
        .forEach((cell) => tableApi.removeSelection(cell));
      selected.forEach((cell) => tableApi.addSelection(cell));
      return { instance, active, tableApi, selected };
    },
    [],
  );

  const run = useCallback(
    (action: TableAction, value?: string) => {
      const activeCell = current.current?.cell;
      const rowOrColumn = /^table(addrow|addcolumn|binrow|bincolumn)/.test(
        action,
      );
      const isColorAction =
        action === "borderColor" || colorScopeFromAction(action) !== null;
      // Keep the color popover open: focusing the editor would dismiss it.
      const state = restore(
        rowOrColumn && activeCell ? [activeCell] : undefined,
        !(menuActive.current && isColorAction),
      );
      if (!state) return;
      const { instance, active, tableApi, selected } = state;
      if (
        action === "tablemerge" &&
        !canMergeCells(tableApi.formalMatrix(active.table), selected)
      )
        return;
      if (action === "tableheaderrow" && !canToggleHeaderRow(active.table))
        return;
      if (action === "equalColumns")
        setEqualColumns(
          active.table,
          !active.table.classList.contains(EQUAL_COLUMNS_CLASS),
        );
      else if (action === "roundedCorners" || action === "squareCorners") {
        active.table.classList.toggle(
          "rte-table-rounded",
          action === "roundedCorners",
        );
        active.table.style.removeProperty("border-radius");
      } else if (action === "setTheme") {
        if (isTableThemeId(value)) applyTableTheme(active.table, value);
      } else if (action === "split")
        splitMergedCells(
          active.table,
          tableApi.formalMatrix(active.table),
          selected,
        );
      else if (
        action === "background" ||
        action === "backgroundRows" ||
        action === "backgroundColumns" ||
        action === "textColor" ||
        action === "textColorRows" ||
        action === "textColorColumns"
      ) {
        const scope = colorScopeFromAction(action) ?? "selection";
        const matrix = tableApi.formalMatrix(active.table);
        const targets = cellsForColorScope(matrix, selected, scope);
        const paintText = action.startsWith("textColor");
        targets.forEach((cell) => {
          if (paintText) cell.style.color = value ?? "";
          else cell.style.backgroundColor = value ?? "";
        });
        tableApi
          .getAllSelectedCells()
          .forEach((cell) => tableApi.removeSelection(cell));
        targets.forEach((cell) => tableApi.addSelection(cell));
        if (current.current?.table === active.table) {
          current.current = {
            ...current.current,
            cells: targets,
            cell: targets[0] ?? current.current.cell,
          };
        }
      } else if (action === "borderColor") {
        active.table.classList.toggle("rte-table-border", !!value);
        if (value) active.table.style.setProperty("--rte-border-color", value);
        else active.table.style.removeProperty("--rte-border-color");
      }
      else if (action === "tableheaderrow") {
        instance.s.save();
        selected.forEach((cell) => tableApi.removeSelection(cell));
        const replacements = toggleHeaderRow(active.table);
        selected.forEach((cell) =>
          tableApi.addSelection(replacements.get(cell) ?? cell),
        );
        instance.s.restore();
      } else if (action === "tablebincolumn") {
        // The bundled command uses cellIndex, which is incorrect after a colspan.
        const [, column] = tableApi.formalCoordinate(active.table, selected[0]);
        tableApi.removeColumn(active.table, column);
      } else if (
        action === "tableaddcolumnbefore" ||
        action === "tableaddcolumnafter"
      ) {
        const matrix = tableApi.formalMatrix(active.table);
        insertColumn(
          active.table,
          matrix,
          columnBoundary(matrix, selected[0], action === "tableaddcolumnafter"),
        );
      } else if (
        action === "justifyright" ||
        action === "justifycenter" ||
        action === "justifyleft" ||
        action === "top" ||
        action === "middle" ||
        action === "bottom"
      ) {
        const cells = Array.from(
          active.table.querySelectorAll<HTMLTableCellElement>("th, td"),
        );
        const textAlign =
          action === "justifyright"
            ? "right"
            : action === "justifycenter"
              ? "center"
              : action === "justifyleft"
                ? "left"
                : null;
        cells.forEach((cell) => {
          if (textAlign) cell.style.textAlign = textAlign;
          else cell.style.verticalAlign = action;
        });
      } else if (
        action === "tableaddrowbefore" ||
        action === "tableaddrowafter"
      ) {
        insertRow(
          active.table,
          tableApi.formalMatrix(active.table),
          selected[0].parentElement as HTMLTableRowElement,
          action === "tableaddrowafter",
        );
      } else instance.execCommand(action, false, active.table);
      ensureHeaderCells(active.table);
      if (
        !active.table.querySelector("th,td") &&
        instance.editor.contains(active.table)
      ) {
        instance.s.setCursorBefore(active.table);
        active.table.remove();
      }
      // Merge/header commands can replace the active cell or its text nodes.
      const remaining = tableApi
        .getAllSelectedCells()
        .filter((cell) => instance.editor.contains(cell));
      const nextCell =
        remaining[0] ??
        active.table.querySelector<HTMLTableCellElement>("th,td");
      if (instance.editor.contains(active.table) && nextCell) {
        if (
          !menuActive.current &&
          !cellFromNode(instance.s.sel?.anchorNode ?? null, instance.editor)
        )
          instance.s.setCursorIn(nextCell, true);
        if (!menuActive.current) range.current = instance.s.range.cloneRange();
        current.current = {
          ...active,
          cell: nextCell,
          cells: remaining.length ? remaining : [nextCell],
        };
      }
      instance.synchronizeValues();
      refresh.current();
    },
    [restore],
  );

  const append = useCallback(
    (kind: "row" | "column") => {
      const instance = editorRef.current,
        active = current.current;
      if (!editable(instance) || !active) return;
      const matrix = tableModule(instance).formalMatrix(active.table);
      const lastRow = matrix[matrix.length - 1];
      const target =
        kind === "row" ? lastRow?.[0] : matrix[0]?.[matrix[0].length - 1];
      if (!target || !restore([target])) return;
      if (kind === "column")
        insertColumn(
          active.table,
          matrix,
          Math.max(...matrix.map((row) => row.length)),
        );
      else
        insertRow(
          active.table,
          matrix,
          active.table.rows[active.table.rows.length - 1],
          true,
        );
      ensureHeaderCells(active.table);
      instance.synchronizeValues();
      refresh.current();
    },
    [restore],
  );

  const onMenuChange = useCallback((open: boolean) => {
    menuActive.current = open;
    refresh.current();
  }, []);
  const requestDelete = useCallback(() => {
    modalActive.current = true;
    deleteRef.current.open();
  }, [deleteRef]);
  const confirmDelete = useCallback(() => {
    run("tablebin");
    deleteRef.current.close();
  }, [run, deleteRef]);
  const onDeleteOpenChange = useCallback(
    (open: boolean) => {
      modalActive.current = open;
      if (!open)
        deferred.current = setTimeout(() => {
          restore();
          refresh.current();
        }, 0);
    },
    [restore],
  );
  const escape = useCallback(() => {
    restore();
    refresh.current();
  }, [restore]);

  return {
    editor,
    editorRef,
    bindEditor,
    context,
    overlayRef,
    toolbarRef,
    modalRef,
    deleteRef,
    openTable,
    finishInsertion,
    run,
    append,
    onMenuChange,
    requestDelete,
    confirmDelete,
    onDeleteOpenChange,
    escape,
  };
}
