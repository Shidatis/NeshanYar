import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchItem,
} from "@/modules/dashboard/sketch/domain/documents";
import { hitTestDocument } from "@/modules/dashboard/sketch/domain/hitTesting/hitTestDocument";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";
import SketchCanvas from "@/modules/dashboard/sketch/workspace/canvas/render/SketchCanvas";

import SketchLayers from "./SketchLayers";
import {
  applyLayerSelectionChange,
  computeLayerReorder,
  isReorderEnabled,
  reorderLayers,
  setLayerVisibility,
} from "./layersModel";

const DOC = ["A", "B", "C", "D"]; // bottom -> top; Layers UI = D C B A

function rect(id: string, name: string): SketchItem {
  // All overlap at (100,100).
  return {
    ...rectangleDefinition.create({ id, center: { x: 100, y: 100 } }),
    name,
  };
}

function createSession() {
  return createSketchSession({
    id: "reorder-layers",
    schemaVersion: SKETCH_SCHEMA_VERSION,
    name: "Reorder",
    page: { width: 800, height: 600 },
    displayUnit: "mm",
    customFonts: [],
    items: [
      rect("A", "Alpha"),
      rect("B", "Beta"),
      rect("C", "Gamma"),
      rect("D", "Delta"),
    ],
  });
}

const ids = (session: ReturnType<typeof createSession>) =>
  session.documentStore
    .getState()
    .getDocument()
    .items.map((item) => item.id);

function legacySnapshot() {
  const state = useSketchStore.getState();
  return JSON.stringify({ items: state.items, selectedIds: state.selectedIds });
}

describe("computeLayerReorder (pure)", () => {
  it("spec example: A above D", () => {
    expect(computeLayerReorder(DOC, ["A"], "D", "before")).toEqual([
      "B",
      "C",
      "D",
      "A",
    ]);
  });

  it("1. moves an item to the top layer", () => {
    expect(computeLayerReorder(DOC, ["B"], "D", "before")).toEqual([
      "A",
      "C",
      "D",
      "B",
    ]);
  });

  it("2. moves an item to the bottom layer", () => {
    expect(computeLayerReorder(DOC, ["D"], "A", "after")).toEqual([
      "D",
      "A",
      "B",
      "C",
    ]);
  });

  it("3. before / after the target", () => {
    // UI D C B A; move D before B => C D B A
    expect(computeLayerReorder(DOC, ["D"], "B", "before")).toEqual([
      "A",
      "B",
      "D",
      "C",
    ]);
    // move D after B => C B D A
    expect(computeLayerReorder(DOC, ["D"], "B", "after")).toEqual([
      "A",
      "D",
      "B",
      "C",
    ]);
  });

  it("4. multi-drag keeps relative Layers order regardless of key order", () => {
    // UI D C B A; drag {A, C} before D => C A D B
    const expected = ["B", "D", "A", "C"];
    expect(computeLayerReorder(DOC, ["A", "C"], "D", "before")).toEqual(
      expected,
    );
    expect(computeLayerReorder(DOC, ["C", "A"], "D", "before")).toEqual(
      expected,
    );
  });

  it("5. self drop and unchanged order give null", () => {
    expect(computeLayerReorder(DOC, ["B"], "B", "before")).toBeNull();
    expect(computeLayerReorder(DOC, ["B", "C"], "C", "after")).toBeNull();
    // UI D C B A: C before B is already true.
    expect(computeLayerReorder(DOC, ["C"], "B", "before")).toBeNull();
    expect(computeLayerReorder(DOC, ["B"], "C", "after")).toBeNull();
  });

  it("6. rejects invalid drops", () => {
    expect(computeLayerReorder(DOC, [], "A", "before")).toBeNull();
    expect(computeLayerReorder(DOC, ["X"], "A", "before")).toBeNull();
    expect(computeLayerReorder(DOC, ["A"], "X", "before")).toBeNull();
    expect(computeLayerReorder(DOC, ["A", "A"], "D", "before")).toBeNull();
    expect(computeLayerReorder(DOC, ["A"], "D", "on")).toBeNull();
  });

  it("keeps hidden items in the full permutation", () => {
    expect(computeLayerReorder(DOC, ["A"], "D", "before")).toHaveLength(4);
  });
});

describe("Layers reorder (Document store)", () => {
  it("8/12. one atomic history entry per drop, selection kept", () => {
    const session = createSession();
    session.editorStore.getState().selectItems(["C", "A"], "replace");
    const selection = session.editorStore.getState().selectedIds;

    expect(reorderLayers(session, ["A", "C"], "D", "before")).toBe(true);

    expect(ids(session)).toEqual(["B", "D", "A", "C"]);
    expect(session.documentStore.getState().history.past).toHaveLength(1);
    expect(session.editorStore.getState().selectedIds).toBe(selection);

    // No-op drop: no history.
    expect(reorderLayers(session, ["C"], "A", "before")).toBe(false);
    expect(session.documentStore.getState().history.past).toHaveLength(1);
  });

  it("7. items are the same objects (geometry/appearance untouched)", () => {
    const session = createSession();
    const before = session.documentStore.getState().getDocument().items;
    reorderLayers(session, ["A"], "D", "before");
    const after = session.documentStore.getState().getDocument().items;
    for (const item of before) {
      expect(after.find((other) => other.id === item.id)).toBe(item);
    }
  });

  it("9/10. Canvas paint order and hit priority follow the new order", () => {
    const session = createSession();
    const point = { x: 100, y: 100 };

    expect(
      hitTestDocument(session.documentStore.getState().getDocument(), point)
        ?.id,
    ).toBe("D");

    reorderLayers(session, ["A"], "D", "before");
    const document = session.documentStore.getState().getDocument();

    const markup = renderToStaticMarkup(<SketchCanvas document={document} />);
    const fills = (markup.match(/transform="matrix\(/g) ?? []).length;
    expect(fills).toBe(4);
    expect(hitTestDocument(document, point)?.id).toBe("A");

    // Hidden top item keeps its slot but is skipped by hit testing.
    setLayerVisibility(session, "A", false);
    const hiddenDoc = session.documentStore.getState().getDocument();
    expect(hiddenDoc.items.map((item) => item.id)).toEqual([
      "B",
      "C",
      "D",
      "A",
    ]);
    expect(hitTestDocument(hiddenDoc, point)?.id).toBe("D");
  });

  it("Layers rows follow the new order immediately", () => {
    const session = createSession();
    reorderLayers(session, ["A"], "D", "before");
    const html = renderToStaticMarkup(<SketchLayers session={session} />);
    const keys = (html.match(/data-key="([^"]*)"/g) ?? []).map((m) =>
      m.slice(10, -1),
    );
    expect(keys).toEqual(["A", "D", "C", "B"]);
  });

  it("11. undo/redo restore and reapply the order", () => {
    const session = createSession();
    reorderLayers(session, ["A"], "D", "before");
    session.documentStore.getState().undo();
    expect(ids(session)).toEqual(DOC);
    session.documentStore.getState().redo();
    expect(ids(session)).toEqual(["B", "C", "D", "A"]);
  });

  it("13. reorder is disabled while a search filter is active", () => {
    expect(isReorderEnabled("")).toBe(true);
    expect(isReorderEnabled("   ")).toBe(true);
    expect(isReorderEnabled("al")).toBe(false);

    // Without search, rows render drag handles (drag enabled).
    const html = renderToStaticMarkup(
      <SketchLayers session={createSession()} />,
    );
    expect((html.match(/slot="drag"/g) ?? []).length).toBe(4);
  });

  it("14. drag handle, eye and row selection are independent controls", () => {
    const session = createSession();
    const html = renderToStaticMarkup(<SketchLayers session={session} />);
    const buttons = html.match(/<button[^>]*>/g) ?? [];

    const handles = buttons.filter((b) => /slot="drag"/.test(b));
    const eyes = buttons.filter((b) => /aria-label="مخفی کردن /.test(b));
    expect(handles).toHaveLength(4);
    expect(eyes).toHaveLength(4);
    for (const eye of eyes) expect(eye).not.toMatch(/slot="drag"/);

    // Eye toggle does not change order or selection.
    session.editorStore.getState().selectItems(["B"], "replace");
    setLayerVisibility(session, "D", false);
    expect(ids(session)).toEqual(DOC);
    expect(session.editorStore.getState().selectedIds).toEqual(["B"]);

    // Row selection does not change order.
    applyLayerSelectionChange(session, new Set(["C"]), ["D", "C", "B", "A"]);
    expect(ids(session)).toEqual(DOC);
  });

  it("15. legacy Sketch.store is never changed", () => {
    const before = legacySnapshot();
    const session = createSession();
    reorderLayers(session, ["A", "B"], "D", "before");
    session.documentStore.getState().undo();
    expect(legacySnapshot()).toBe(before);
  });
});

describe("round-trip layer drops", () => {
  it.each([false, true])("restores paint and hit order when raised again (group=%s)", (grouped) => {
    const initial = createSession().documentStore.getState().getDocument();
    const lower = rect("lower", "Lower");
    const upper = rect("upper", "Upper");
    const session = createSketchSession({
      ...initial,
      items: grouped ? [lower, {...upper, parentId:"group"}, {
        id:"group", type:"group", visible:true, name:"Group", transform:upper.transform,
      }] : [lower,upper],
    });
    const check = (top: string) => {
      const current = session.documentStore.getState().getDocument();
      const svg = renderToStaticMarkup(<SketchCanvas document={current}/>);
      const order = Array.from(svg.matchAll(/data-sketch-shape-item="([^"]+)"/g), m=>m[1]);
      expect(order).toEqual(top === "upper" ? ["lower","upper"] : ["upper","lower"]);
      expect(hitTestDocument(current,{x:100,y:100})?.id).toBe(top);
    };
    const id = grouped ? "group" : "upper";
    expect(reorderLayers(session,[id],"lower","after")).toBe(true);
    check("lower");
    expect(reorderLayers(session,[id],"lower","before")).toBe(true);
    check("upper");
    expect(reorderLayers(session,["lower"],id,"before")).toBe(true);
    check("lower");
    expect(reorderLayers(session,["lower"],id,"after")).toBe(true);
    check("upper");
    session.documentStore.getState().undo();
    check("lower");
    session.documentStore.getState().redo();
    check("upper");
  });
});
