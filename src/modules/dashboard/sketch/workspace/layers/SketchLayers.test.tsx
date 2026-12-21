import { removeSketchItems } from "../../application/editor/removeSketchItems";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { ellipseDefinition } from "@/modules/dashboard/sketch/items/ellipse/definition";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";

import SketchLayers from "./SketchLayers";
import {
  applyLayerSelectionChange,
  getLayerList,
  getLayerName,
  isBlankListPointer,
} from "./layersModel";

// ============================================
// Fixtures
// ============================================

function rect(id: string, name?: string): SketchItem {
  const item = rectangleDefinition.create({ id, center: { x: 100, y: 100 } });
  return name === undefined ? item : { ...item, name };
}

function svgItem(id: string): SketchItem {
  return {
    id,
    type: "svg",
    visible: true,
    transform: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 },
    markup: "<svg/>",
    viewBox: { x: 0, y: 0, width: 10, height: 10 },
  } as SketchItem;
}

function createDocument(items: SketchItem[]): SketchDocument {
  return {
    id: "layers-test",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Layers",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items,
  };
}

function createSession() {
  return createSketchSession(
    createDocument([rect("A", "Alpha"), rect("B", "Beta"), rect("C", "Gamma")]),
  );
}

type Row = { key: string; selected: boolean; label: string };

it("offers ungroup on the group row even when another layer is selected", () => {
  const session = createSketchSession(createDocument([
    { ...rect("A"), parentId: "G" },
    { ...rect("B"), parentId: "G" },
    { id: "G", type: "group", name: "Diamond", visible: true, transform: rect("A").transform },
    rect("C", "Other"),
  ]));
  session.editorStore.getState().selectItems(["C"]);
  const html = renderToStaticMarkup(<SketchLayers session={session} onUngroup={() => {}} />);
  expect(html).toContain('aria-label="لغو گروه‌بندی Diamond"');
  expect(html).not.toContain('aria-label="لغو گروه‌بندی Other"');
});

/** Real render of the panel (SSR markup) and parse of its rows. */
function renderRows(session: ReturnType<typeof createSession>): {
  html: string;
  rows: Row[];
} {
  const html = renderToStaticMarkup(<SketchLayers session={session} />);
  const rows: Row[] = [];
  const pattern = /<div[^>]*role="row"[^>]*>/g;

  for (const match of html.match(pattern) ?? []) {
    rows.push({
      key: /data-key="([^"]*)"/.exec(match)![1],
      selected: /aria-selected="true"/.test(match),
      label: /aria-label="([^"]*)"/.exec(match)?.[1] ?? "",
    });
  }

  return { html, rows };
}

function legacySnapshot() {
  const state = useSketchStore.getState();
  return JSON.stringify({
    items: state.items,
    selectedIds: state.selectedIds,
  });
}

// ============================================
// Tests
// ============================================

describe("SketchLayers (SketchSession)", () => {
  it("1. renders layers directly from the Document store", () => {
    const session = createSession();
    const { rows } = renderRows(session);

    expect(rows.map((row) => row.label)).toEqual(["Gamma", "Beta", "Alpha"]);
  });

  it("2. shows the real item count and reverse document order", () => {
    const session = createSession();
    const { html, rows } = renderRows(session);

    const ids = session.documentStore
      .getState()
      .getDocument()
      .items.map((item) => item.id);

    expect(rows.map((row) => row.key)).toEqual([...ids].reverse());
    expect(html).toContain(`>${ids.length} `);
  });

  it("3. reflects a single canvas selection", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["B"], "replace");

    const { rows } = renderRows(session);

    expect(rows.filter((row) => row.selected).map((row) => row.key)).toEqual([
      "B",
    ]);
  });

  it("4. reflects every layer of a multi canvas selection", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["C", "A"], "replace");

    const { rows } = renderRows(session);

    expect(
      rows
        .filter((row) => row.selected)
        .map((row) => row.key)
        .sort(),
    ).toEqual(["A", "C"]);
    expect(session.editorStore.getState().selectedIds).toEqual(["C", "A"]);
  });

  it("5. layer click replaces the Editor store selection", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A", "C"], "replace");

    // React Aria "replace" click on B emits {B}.
    applyLayerSelectionChange(session, new Set(["B"]), ["C", "B", "A"]);

    expect(session.editorStore.getState().selectedIds).toEqual(["B"]);
    expect(
      renderRows(session)
        .rows.filter((row) => row.selected)
        .map((row) => row.key),
    ).toEqual(["B"]);
  });

  it("5b. ctrl/shift multi-select keeps existing order and appends", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["C", "A"], "replace");

    applyLayerSelectionChange(session, new Set(["A", "B", "C"]), [
      "C",
      "B",
      "A",
    ]);
    expect(session.editorStore.getState().selectedIds).toEqual(["C", "A", "B"]);

    applyLayerSelectionChange(session, "all", ["C", "B"]);
    expect(session.editorStore.getState().selectedIds).toEqual(["C", "B"]);
  });

  it("6. selecting a layer switches the active tool to select", () => {
    const session = createSession();
    session.editorStore.getState().setActiveTool("rectangle");

    applyLayerSelectionChange(session, new Set(["A"]), ["C", "B", "A"]);

    expect(session.editorStore.getState().activeToolId).toBe("select");
  });

  it("7. blank-space clear empties the Editor store selection", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A", "B"], "replace");

    applyLayerSelectionChange(session, new Set(), ["C", "B", "A"]);
    expect(session.editorStore.getState().selectedIds).toEqual([]);

    const box = {
      rect: { left: 0, top: 0 },
      clientLeft: 12, // RTL scrollbar on the left
      clientTop: 0,
      clientWidth: 288,
      clientHeight: 400,
    };

    expect(
      isBlankListPointer({
        ...box,
        isListElement: true,
        clientX: 100,
        clientY: 50,
      }),
    ).toBe(true);
    // Scrollbar area.
    expect(
      isBlankListPointer({
        ...box,
        isListElement: true,
        clientX: 5,
        clientY: 50,
      }),
    ).toBe(false);
    // Row / button / search (target is not the list element).
    expect(
      isBlankListPointer({
        ...box,
        isListElement: false,
        clientX: 100,
        clientY: 50,
      }),
    ).toBe(false);
  });

  it("8. search filters without touching document or selection", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["A", "C"], "replace");

    const documentBefore = session.documentStore.getState().getDocument();
    const selectionBefore = session.editorStore.getState().selectedIds;

    const items = documentBefore.items;
    expect(getLayerList(items, "be").map((item) => item.id)).toEqual(["B"]);
    expect(getLayerList(items, "zzz")).toEqual([]);
    expect(getLayerList(items, "").map((item) => item.id)).toEqual([
      "C",
      "B",
      "A",
    ]);

    // Toggling a visible row while others are filtered out keeps hidden ones.
    applyLayerSelectionChange(session, new Set(["A", "C", "B"]), ["B"]);
    expect(session.editorStore.getState().selectedIds).toEqual(["A", "C", "B"]);

    expect(session.documentStore.getState().getDocument()).toBe(documentBefore);
    expect(selectionBefore).toEqual(["A", "C"]);
  });

  it("9. reacts to items added to the document", () => {
    const session = createSession();
    session.documentStore.getState().applyChange({
      add: [{ item: rect("D", "Delta") }],
    });

    const { html, rows } = renderRows(session);
    expect(rows[0].key).toBe("D");
    expect(rows).toHaveLength(4);
    expect(html).toContain(">4 ");
  });

  it("10. undo/redo keep the list in sync", () => {
    const session = createSession();
    const store = session.documentStore.getState();
    store.applyChange({ add: [{ item: rect("D", "Delta") }] });

    session.documentStore.getState().undo();
    expect(renderRows(session).rows.map((row) => row.key)).toEqual([
      "C",
      "B",
      "A",
    ]);

    session.documentStore.getState().redo();
    expect(renderRows(session).rows.map((row) => row.key)).toEqual([
      "D",
      "C",
      "B",
      "A",
    ]);
  });

  it("11. migrated layers do not import the legacy store or types", () => {
    for (const file of [
      "SketchLayers.tsx",
      "SketchLayerItem.tsx",
      "layersModel.ts",
    ]) {
      const source = readFileSync(join(__dirname, file), "utf8");
      expect(source).not.toMatch(/store\/Sketch\.store/);
      expect(source).not.toMatch(/store\/Sketch\.types/);
      expect(source).not.toMatch(/useSketchStore/);
    }

    const session = createSession();
    const before = legacySnapshot();
    applyLayerSelectionChange(session, new Set(["A"]), ["C", "B", "A"]);
    renderRows(session);
    expect(legacySnapshot()).toBe(before);
  });

  it("12. svg / unnamed items render safely with type-based fallback", () => {
    const unnamed = ellipseDefinition.create({
      id: "E",
      center: { x: 10, y: 10 },
    });
    const session = createSketchSession(
      createDocument([svgItem("S"), { ...unnamed, name: undefined }]),
    );

    const { rows } = renderRows(session);
    expect(rows.map((row) => row.key)).toEqual(["E", "S"]);
    expect(rows.every((row) => row.label.length > 0)).toBe(true);
    expect(getLayerName(svgItem("S"))).toBe("SVG");
    expect(
      getLayerName({
        ...svgItem("X"),
        type: "future",
      } as unknown as SketchItem),
    ).toBeTruthy();
  });

  it("13. eye buttons are active and rendering never touches the legacy store", () => {
    const session = createSession();
    const before = legacySnapshot();
    const { html } = renderRows(session);

    const buttons = html.match(/<button[^>]*>/g) ?? [];
    const rowButtons = buttons.filter((button) =>
      /aria-label="مخفی کردن (Alpha|Beta|Gamma)"/.test(button),
    );

    expect(rowButtons).toHaveLength(3);
    for (const button of rowButtons) {
      expect(button).not.toMatch(/disabled=""/);
    }

    expect(legacySnapshot()).toBe(before);
  });
});

it("removes canvas deletions from a long layer list and restores exact IDs on undo", () => {
  const items = Array.from({ length: 160 }, (_, i) => rect(`shape-${i}`, "مستطیل"));
  const session = createSketchSession(createDocument(items));
  const order = items.map(item => item.id).reverse();
  const keys = () => renderRows(session).rows.map(row => row.key);
  const remove = (ids: string[]) => {
    session.editorStore.getState().selectItems(ids, "replace");
    expect(removeSketchItems(session, "selection", () => {})).toBe(true);
  };
  const batch = order.filter((_, i) => i % 3 === 0);
  remove(batch);
  const remaining = order.filter(id => !batch.includes(id));
  expect(keys()).toEqual(remaining);
  remove([remaining[50]]);
  const after = remaining.filter(id => id !== remaining[50]);
  expect(keys()).toEqual(after);
  session.documentStore.getState().undo();
  expect(keys()).toEqual(remaining);
  session.documentStore.getState().redo();
  expect(keys()).toEqual(after);
  session.dispose();
}, 15000);
